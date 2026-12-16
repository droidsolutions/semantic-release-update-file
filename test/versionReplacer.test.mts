import * as chai from "chai";
import { readFileSync } from "node:fs";
import type { PrepareContext } from "semantic-release";
import Sinon, { type SinonSpy } from "sinon";
import {
  updateContainerfile,
  updateK8sYaml,
  updatePubspecVersion,
  updateVersionPropertyInYaml,
  updateToml,
  updateXml,
} from "../lib/versionReplacer.mjs";

describe("versionReplacer", function () {
  context("updateK8sYaml", function () {
    const sampleContent = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.8.2
          name: identity-provider`;

    it("should replace container image version", function () {
      const actual = updateK8sYaml(sampleContent, "my.registry.com/some/image", "3.0.0");

      const expected = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v3.0.0
          name: identity-provider`;
      chai.expect(actual).to.equal(expected);
    });

    it("should replace container image version with suffix", function () {
      const content = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.8.2-alpine
          name: identity-provider`;
      const actual = updateK8sYaml(content, "my.registry.com/some/image", "3.0.0", "2.8.2");

      const expected = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v3.0.0-alpine
          name: identity-provider`;
      chai.expect(actual).to.equal(expected);
    });

    it("should replace container image version with version suffix", function () {
      const content = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v4.0.0-beta.1-alpine
          name: identity-provider`;
      const actual = updateK8sYaml(content, "my.registry.com/some/image", "4.0.0-beta.2", "4.0.0-beta.1");

      const expected = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v4.0.0-beta.2-alpine
          name: identity-provider`;
      chai.expect(actual).to.equal(expected);
    });

    it("should replace all container image occurences", function () {
      const content = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.0.0-api
          name: backend
---
apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.0.0-worker
          name: worker`;
      const actual = updateK8sYaml(content, "my.registry.com/some/image", "2.1.0", "2.0.0");

      const expected = `apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.1.0-api
          name: backend
---
apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      containers:
        - image: my.registry.com/some/image:v2.1.0-worker
          name: worker`;
      chai.expect(actual).to.equal(expected);
    });

    it("should replace version of double-quoted image", function () {
      const actual = updateK8sYaml(
        `      - image: "my.registry.com/some/image:1.2.3"\n`,
        "my.registry.com/some/image",
        "1.3.0",
      );

      chai.expect(actual).to.equal(`      - image: "my.registry.com/some/image:1.3.0"\n`);
    });

    it("should replace version of single-quoted image", function () {
      const actual = updateK8sYaml(
        `      - image: 'my.registry.com/some/image:v1.2.3'\n`,
        "my.registry.com/some/image",
        "1.3.0",
      );

      chai.expect(actual).to.equal(`      - image: 'my.registry.com/some/image:v1.3.0'\n`);
    });

    it("should replace version of quoted image with old version and suffix", function () {
      const actual = updateK8sYaml(
        `      - image: "my.registry.com/some/image:v2.8.2-alpine"\n`,
        "my.registry.com/some/image",
        "3.0.0",
        "2.8.2",
      );

      chai.expect(actual).to.equal(`      - image: "my.registry.com/some/image:v3.0.0-alpine"\n`);
    });

    it("should replace all occurrences of quoted and unquoted images", function () {
      const content = `        - image: "my.registry.com/some/image:2.0.0"
---
        - image: my.registry.com/some/image:2.0.0
---
        - image: 'my.registry.com/some/image:2.0.0'`;
      const actual = updateK8sYaml(content, "my.registry.com/some/image", "2.1.0");

      const expected = `        - image: "my.registry.com/some/image:2.1.0"
---
        - image: my.registry.com/some/image:2.1.0
---
        - image: 'my.registry.com/some/image:2.1.0'`;
      chai.expect(actual).to.equal(expected);
    });

    it("should match the old version literally", function () {
      chai
        .expect(() =>
          updateK8sYaml(
            `        - image: my.registry.com/some/image:1x2x3\n`,
            "my.registry.com/some/image",
            "2.0.0",
            "1.2.3",
          ),
        )
        .to.throw("Unable to match image and old version in yaml file.");
    });

    it("should throw an error if image could not be matched", function () {
      chai
        .expect(() => updateK8sYaml(sampleContent, "my.registry.com/some/other", "2.8.2", "3.0.0"))
        .to.throw("Unable to match image and old version in yaml file.");
    });
  });

  context("updatePubspecVersion", function () {
    const sampleContent = `name: some-module
description: Some plugin for Flutter apps
version: 0.9.0
author: Stefan Ißmer <stefan.issmer@droidsolutions.de>
homepage: https://somewhere.on/line

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^0.12.0+2

dev_dependencies:
  flutter_test:
    sdk: flutter
  mockito: ^4.1.1`;

    it("should replace version in pubspec.yaml", function () {
      const actual = updatePubspecVersion(sampleContent, "0.9.0", "1.0.0");

      const expected = `name: some-module
description: Some plugin for Flutter apps
version: 1.0.0
author: Stefan Ißmer <stefan.issmer@droidsolutions.de>
homepage: https://somewhere.on/line

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^0.12.0+2

dev_dependencies:
  flutter_test:
    sdk: flutter
  mockito: ^4.1.1`;
      chai.expect(actual).to.equal(expected);
    });

    it("should set first version in pubspec.yaml (first release)", function () {
      const actual = updatePubspecVersion(sampleContent, undefined, "1.0.0");

      const expected = `name: some-module
description: Some plugin for Flutter apps
version: 1.0.0
author: Stefan Ißmer <stefan.issmer@droidsolutions.de>
homepage: https://somewhere.on/line

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^0.12.0+2

dev_dependencies:
  flutter_test:
    sdk: flutter
  mockito: ^4.1.1`;
      chai.expect(actual).to.equal(expected);
    });

    it("should increment build number if present", function () {
      const sampleContentWithBuildNumber = `name: some-module
description: Some plugin for Flutter apps
version: 0.9.0+1
author: Stefan Ißmer <stefan.issmer@droidsolutions.de>
homepage: https://somewhere.on/line

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^0.12.0+2

dev_dependencies:
  flutter_test:
    sdk: flutter
  mockito: ^4.1.1`;

      const actual = updatePubspecVersion(sampleContentWithBuildNumber, "0.9.0", "1.0.0");

      const expected = `name: some-module
description: Some plugin for Flutter apps
version: 1.0.0+2
author: Stefan Ißmer <stefan.issmer@droidsolutions.de>
homepage: https://somewhere.on/line

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  flutter:
    sdk: flutter
  http: ^0.12.0+2

dev_dependencies:
  flutter_test:
    sdk: flutter
  mockito: ^4.1.1`;

      chai.expect(actual).to.equal(expected);
    });

    it("should replace prerelease version", function () {
      const sampleContentWithPrerelease = `name: some-module
description: Some plugin for Flutter apps
version: 2.0.0-develop.1
homepage: https://somewhere.on/line`;

      const actual = updatePubspecVersion(sampleContentWithPrerelease, undefined, "2.0.0-develop.2");

      const expected = `name: some-module
description: Some plugin for Flutter apps
version: 2.0.0-develop.2
homepage: https://somewhere.on/line`;

      chai.expect(actual).to.equal(expected);
    });

    it("should only replace the version property when the version also appears earlier in the file", function () {
      const content = `name: app
description: Port of foo 1.2.3+4 to Flutter
version: 1.2.3+4
`;

      const actual = updatePubspecVersion(content, "1.2.3", "1.3.0");

      const expected = `name: app
description: Port of foo 1.2.3+4 to Flutter
version: 1.3.0+5
`;
      chai.expect(actual).to.equal(expected);
    });
  });

  context("updateXml", function () {
    let context: PrepareContext;
    const sampleContent = `<PropertyGroup>
  <RepositoryBranch>dev</RepositoryBranch>
  <RepositoryCommit></RepositoryCommit>
  <VersionPrefix>0.9.0</VersionPrefix>
</PropertyGroup>`;

    before(function () {
      context = {
        nextRelease: { version: "1.0.0", gitHead: "", gitTag: "", notes: "", type: "minor", channel: "", name: "" },
        logger: {
          error: Sinon.spy() as any,
          log: Sinon.spy() as any,
        } as any,
        env: {
          CI_COMMIT_SHA: "997f96fd00c3898141b7fc10b1d53ba476a41017",
        },
        branch: { name: "master" },
      } as unknown as PrepareContext;
    });

    it("should set content of XML tag", function () {
      const actual = updateXml(
        sampleContent,
        [
          { key: "RepositoryBranch", value: "${branch.name}" },
          { key: "RepositoryCommit", value: "${CI_COMMIT_SHA}" },
          { key: "VersionPrefix", value: "${nextRelease.version}" },
        ],
        context,
      );

      const expected = `<PropertyGroup>
  <RepositoryBranch>master</RepositoryBranch>
  <RepositoryCommit>997f96fd00c3898141b7fc10b1d53ba476a41017</RepositoryCommit>
  <VersionPrefix>1.0.0</VersionPrefix>
</PropertyGroup>`;

      chai.expect(actual).to.equal(expected);
    });

    it("should log when key is not in xml file", function () {
      updateXml(
        sampleContent,
        [
          { key: "VersionPrefix", value: "${nextRelease.version}" },
          { key: "non-existant", value: " not-used" },
          { key: "RepositoryBranch", value: "${branch.test}" },
        ],
        context,
      );

      const errorSpy = context.logger.error as SinonSpy;
      chai.expect(errorSpy.callCount).to.equal(1);
      chai.expect(errorSpy.args.length).to.be.greaterThanOrEqual(1);
      chai.expect(errorSpy.args[0][0]).to.equal("Unable to match non-existant in xml file.");

      const logSpy = context.logger.log as SinonSpy;
      chai.expect(logSpy.callCount).to.equal(1);
      chai.expect(logSpy.args.length).to.be.greaterThanOrEqual(1);
      chai
        .expect(logSpy.args[0][0])
        .to.equal("Skipping replacement of key RepositoryBranch in xml file because value would be empty.");
    });

    it("should render values mixing text, expressions and interpolate tags", function () {
      const actual = updateXml(
        "<A></A><B></B><C></C>",
        [
          { key: "A", value: "v${nextRelease.version}-${branch.name}" },
          { key: "B", value: '${nextRelease.version.split(".")[0]}' },
          { key: "C", value: "<%= nextRelease.version %>" },
        ],
        context,
      );

      chai.expect(actual).to.equal("<A>v1.0.0-master</A><B>1</B><C>1.0.0</C>");
    });

    it("should match the key literally", function () {
      const actual = updateXml(
        "<Version_Prefix>0.1.0</Version_Prefix>\n<Version.Prefix>0.9.0</Version.Prefix>",
        [{ key: "Version.Prefix", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal("<Version_Prefix>0.1.0</Version_Prefix>\n<Version.Prefix>1.0.0</Version.Prefix>");
    });

    it("should throw when a value references an undefined variable", function () {
      chai
        .expect(() => updateXml("<A></A>", [{ key: "A", value: "${UNSET_VARIABLE}" }], context))
        .to.throw(ReferenceError, "UNSET_VARIABLE is not defined");
    });
  });

  context("updateContainerfile", function () {
    let context: PrepareContext;
    const sampleContent = `FROM mcr.microsoft.com/dotnet/sdk:6.0 as build

LABEL maintainer="Stefan Ißmer | DroidSolutions GmbH <stefan.issmer@droidsolutions.de"
LABEL version="v1.1.0"

WORKDIR /source`;

    before(function () {
      context = {
        nextRelease: {
          version: "1.2.0",
          gitHead: "8d019d592c357f5db71cd585aacd39222e71a21e",
          gitTag: "v1.2.0",
          notes: "",
          type: "minor",
          name: "",
          channel: "",
        },
        logger: {
          error: Sinon.spy() as any,
          log: Sinon.spy() as any,
        } as any,
        env: {
          CI_COMMIT_SHA: "8d019d592c357f5db71cd585aacd39222e71a21e",
        },
        branch: { name: "master" },
      } as unknown as PrepareContext;
    });

    it("should replace version label", function () {
      const actual = updateContainerfile(sampleContent, "version", context);

      const expected = `FROM mcr.microsoft.com/dotnet/sdk:6.0 as build

LABEL maintainer="Stefan Ißmer | DroidSolutions GmbH <stefan.issmer@droidsolutions.de"
LABEL version="v1.2.0"

WORKDIR /source`;

      chai.expect(actual).to.equal(expected);
    });

    it("should match the label name literally", function () {
      const content = `FROM alpine
LABEL app-version="0.1.0"
LABEL app.version="1.1.0"
`;
      const actual = updateContainerfile(content, "app.version", context);

      const expected = `FROM alpine
LABEL app-version="0.1.0"
LABEL app.version="1.2.0"
`;
      chai.expect(actual).to.equal(expected);
    });

    it("should set version of empty label", function () {
      const actual = updateContainerfile(`FROM alpine\nLABEL version=""\n`, "version", context);

      chai.expect(actual).to.equal(`FROM alpine\nLABEL version="1.2.0"\n`);
    });
  });

  context("updatePropertyInYaml", function () {
    it("should replace version in yaml file", function () {
      const sampleContent = `name: some-module
description: Some yaml file
version: 0.9.0

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  something:
    hosted:
      name: something
      url: https://somewhere.on/line
    version: 1.2.3`;
      const actual = updateVersionPropertyInYaml(sampleContent, "version", "1.0.0");

      const expected = `name: some-module
description: Some yaml file
version: 1.0.0

environment:
  sdk: ">=2.2.0 <3.0.0"

dependencies:
  something:
    hosted:
      name: something
      url: https://somewhere.on/line
    version: 1.2.3`;

      chai.expect(actual).to.equal(expected);
    });

    it("should replace pre-release version in yaml file", function () {
      const sampleContent = `name: some-module
description: Some yaml file
version: 1.19.0-dev.21+123`;
      const actual = updateVersionPropertyInYaml(sampleContent, "version", "1.20.0");

      const expected = `name: some-module
description: Some yaml file
version: 1.20.0+124`;

      chai.expect(actual).to.equal(expected);
    });

    it("should match the property name literally", function () {
      const sampleContent = `app_version: 0.1.0
app.version: 0.9.0`;
      const actual = updateVersionPropertyInYaml(sampleContent, "app.version", "1.0.0");

      const expected = `app_version: 0.1.0
app.version: 1.0.0`;

      chai.expect(actual).to.equal(expected);
    });

    it("should keep v prefix of version in yaml file", function () {
      const sampleContent = `name: some-module
version: v1.19.0+123`;
      const actual = updateVersionPropertyInYaml(sampleContent, "version", "1.20.0");

      const expected = `name: some-module
version: v1.20.0+124`;

      chai.expect(actual).to.equal(expected);
    });

    it("should replace the property value instead of an earlier occurrence of the same version", function () {
      const sampleContent = `name: some-module
# bumped from 0.9.0 in the last release
version: 0.9.0`;
      const actual = updateVersionPropertyInYaml(sampleContent, "version", "1.0.0");

      const expected = `name: some-module
# bumped from 0.9.0 in the last release
version: 1.0.0`;

      chai.expect(actual).to.equal(expected);
    });
  });

  context("updateToml", function () {
    let context: PrepareContext;
    const fixture = readFileSync(new URL("./Fixture/pyproject.toml", import.meta.url)).toString();

    beforeEach(function () {
      context = {
        nextRelease: { version: "1.2.0", gitHead: "", gitTag: "", notes: "", type: "minor", channel: "", name: "" },
        logger: {
          error: Sinon.spy() as any,
          log: Sinon.spy() as any,
        } as any,
        env: {
          CI_COMMIT_SHA: "997f96fd00c3898141b7fc10b1d53ba476a41017",
        },
        branch: { name: "main" },
      } as unknown as PrepareContext;
    });

    it("should only change the version line of the addressed table", function () {
      const actual = updateToml(fixture, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(fixture.replace('version = "0.1.0"  # set by', 'version = "1.2.0"  # set by'));
    });

    it("should address nested tables by their dotted path", function () {
      const actual = updateToml(
        fixture,
        [{ key: "tool.hatch.version.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal(fixture.replace('version = "0.0.0"', 'version = "1.2.0"'));
    });

    it("should update a top-level key before the first table", function () {
      const actual = updateToml(fixture, [{ key: "schema", value: "2" }], context);

      chai.expect(actual).to.equal(fixture.replace('schema = "1"', 'schema = "2"'));
    });

    it("should not match a top-level key inside a table", function () {
      chai
        .expect(() => updateToml(fixture, [{ key: "version", value: "${nextRelease.version}" }], context))
        .to.throw(Error, "Unable to match key version in toml file.");
    });

    it("should throw when the key is not in the table", function () {
      chai
        .expect(() => updateToml(fixture, [{ key: "project.license", value: "MIT" }], context))
        .to.throw(Error, "Unable to match key project.license in toml file.");
    });

    it("should throw when the table does not exist", function () {
      chai
        .expect(() => updateToml(fixture, [{ key: "tool.poetry.version", value: "${nextRelease.version}" }], context))
        .to.throw(Error, "Unable to match key tool.poetry.version in toml file.");
    });

    it("should end a table at an array of tables header", function () {
      const content = `[project]\nname = "a"\n\n[[project.authors]]\nversion = "0.1.0"\n`;

      chai
        .expect(() => updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context))
        .to.throw(Error, "Unable to match key project.version in toml file.");
    });

    it("should keep single quotes of a literal string", function () {
      const actual = updateToml(
        "[project]\nversion = '0.1.0'\n",
        [{ key: "project.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal("[project]\nversion = '1.2.0'\n");
    });

    it("should write a double quoted string when the value contains a single quote", function () {
      const actual = updateToml("[project]\nname = 'a'\n", [{ key: "project.name", value: "it's" }], context);

      chai.expect(actual).to.equal('[project]\nname = "it\'s"\n');
    });

    it("should escape backslashes and double quotes in basic strings", function () {
      const actual = updateToml('[project]\nname = "a"\n', [{ key: "project.name", value: 'say "hi" \\o/' }], context);

      chai.expect(actual).to.equal('[project]\nname = "say \\"hi\\" \\\\o/"\n');
    });

    it("should keep whitespace, indentation and a trailing comment", function () {
      const actual = updateToml(
        '[project]\n  version\t=   "0.1.0"   # managed\n',
        [{ key: "project.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal('[project]\n  version\t=   "1.2.0"   # managed\n');
    });

    it("should match table headers with whitespace and a comment", function () {
      const actual = updateToml(
        '[ tool . poetry ]  # poetry\nversion = "0.1.0"\n',
        [{ key: "tool.poetry.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal('[ tool . poetry ]  # poetry\nversion = "1.2.0"\n');
    });

    it("should keep CRLF line endings", function () {
      const actual = updateToml(
        '[project]\r\nversion = "0.1.0"\r\n[tool.x]\r\nversion = "0.1.0"\r\n',
        [{ key: "project.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal('[project]\r\nversion = "1.2.0"\r\n[tool.x]\r\nversion = "0.1.0"\r\n');
    });

    it("should match the key literally", function () {
      chai
        .expect(() => updateToml('[project]\nversion = "0.1.0"\n', [{ key: "project.vers?ion", value: "1" }], context))
        .to.throw(Error, "Unable to match key project.vers?ion in toml file.");
    });

    it("should not match a key that only starts with the configured key", function () {
      chai
        .expect(() => updateToml('[project]\nversion-file = "x"\n', [{ key: "project.version", value: "1" }], context))
        .to.throw(Error, "Unable to match key project.version in toml file.");
    });

    it("should render the value with the context and env", function () {
      const actual = updateToml(
        '[tool.build]\nbranch = ""\ncommit = ""\n',
        [
          { key: "tool.build.branch", value: "${branch.name}" },
          { key: "tool.build.commit", value: "${CI_COMMIT_SHA}" },
        ],
        context,
      );

      chai
        .expect(actual)
        .to.equal('[tool.build]\nbranch = "main"\ncommit = "997f96fd00c3898141b7fc10b1d53ba476a41017"\n');
    });

    it("should match quoted segments of a table header", function () {
      const actual = updateToml(
        '[tool."droid"]\nversion = "0.1.0"\n',
        [{ key: "tool.droid.version", value: "${nextRelease.version}" }],
        context,
      );

      chai.expect(actual).to.equal('[tool."droid"]\nversion = "1.2.0"\n');
    });

    it("should not end a table at a nested array inside a multi-line array", function () {
      const content = '[project]\nmatrix = [\n  ["a"],\n]\nversion = "0.1.0"\n';

      const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
    });

    it("should throw for multi-line basic string values", function () {
      chai
        .expect(() =>
          updateToml('[project]\nversion = """0.1.0"""\n', [{ key: "project.version", value: "1" }], context),
        )
        .to.throw(Error, "Unable to match key project.version in toml file.");
    });

    it("should throw for multi-line literal string values", function () {
      chai
        .expect(() =>
          updateToml("[project]\nversion = '''0.1.0'''\n", [{ key: "project.version", value: "1" }], context),
        )
        .to.throw(Error, "Unable to match key project.version in toml file.");
    });

    it("should escape line breaks in the value", function () {
      const actual = updateToml("[project]\nname = 'a'\n", [{ key: "project.name", value: "a\nb" }], context);

      chai.expect(actual).to.equal('[project]\nname = "a\\nb"\n');
    });

    it("should escape other control characters in the value", function () {
      const actual = updateToml(
        '[project]\nname = "a"\n',
        [{ key: "project.name", value: "\b\f\u0000\u001f\u007f" }],
        context,
      );

      chai.expect(actual).to.equal('[project]\nname = "\\b\\f\\u0000\\u001F\\u007F"\n');
    });

    it("should write a double quoted string when the value contains a control character", function () {
      const actual = updateToml("[project]\nname = 'a'\n", [{ key: "project.name", value: "a\u0001" }], context);

      chai.expect(actual).to.equal('[project]\nname = "a\\u0001"\n');
    });

    it("should keep a tab in a literal string", function () {
      const actual = updateToml("[project]\nname = 'a'\n", [{ key: "project.name", value: "a\tb" }], context);

      chai.expect(actual).to.equal("[project]\nname = 'a\tb'\n");
    });

    it("should ignore a key line inside a multi-line basic string", function () {
      const content = '[project]\ndescription = """\nversion = "9.9.9"\n"""\nversion = "0.1.0"\n';

      const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
    });

    it("should ignore a table header inside a multi-line literal string", function () {
      const content = "[project]\ndescription = '''\n[tool.x]\n'''\nversion = \"0.1.0\"\n";

      const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
    });

    it("should not end a multi-line basic string at escaped quotes", function () {
      const content = '[project]\ndescription = """\na \\""" b\nversion = "9.9.9"\n"""\nversion = "0.1.0"\n';

      const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
    });

    it("should end a multi-line string at closing quotes followed by quotes of its content", function () {
      const content = `[project]\ndescription = """a\nb""""  # "'''\nversion = "0.1.0"\n`;

      const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

      chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
    });

    for (const line of [`a = """x"""`, `a = '''x'''`, `a = '"""'`, `a = "'''"`, `a = "\\" '''"`, `a = 1  # """`]) {
      it(`should not open a multi-line string for ${line}`, function () {
        const content = `[project]\n${line}\nversion = "0.1.0"\n`;

        const actual = updateToml(content, [{ key: "project.version", value: "${nextRelease.version}" }], context);

        chai.expect(actual).to.equal(content.replace("0.1.0", "1.2.0"));
      });
    }

    it("should skip and log a replacement whose value would be empty", function () {
      const content = '[project]\nversion = "0.1.0"\n';

      const actual = updateToml(content, [{ key: "project.version", value: "${branch.missing}" }], context);

      chai.expect(actual).to.equal(content);
      chai
        .expect((context.logger.log as SinonSpy).args[0][0])
        .to.equal("Skipping replacement of key project.version in toml file because value would be empty.");
    });
  });
});
