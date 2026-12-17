# [2.1.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v2.0.2...v2.1.0) (2026-12-17)

### Bug Fixes

* **toml:** skip multi-line strings, escape control characters and reject empty keys ([a373953](https://github.com/droidsolutions/semantic-release-update-file/commit/a3739534da1e1cc706d28fe09cac43da0b8a9e04))

### Features

* add toml file type ([e42b80c](https://github.com/droidsolutions/semantic-release-update-file/commit/e42b80c1b7aacf1a8f129b8cbb58f16812d118f5))

# [2.1.0-beta.1](https://github.com/droidsolutions/semantic-release-update-file/compare/v2.0.2...v2.1.0-beta.1) (2026-12-16)

### Bug Fixes

* **toml:** skip multi-line strings, escape control characters and reject empty keys ([a373953](https://github.com/droidsolutions/semantic-release-update-file/commit/a3739534da1e1cc706d28fe09cac43da0b8a9e04))

### Features

* add toml file type ([e42b80c](https://github.com/droidsolutions/semantic-release-update-file/commit/e42b80c1b7aacf1a8f129b8cbb58f16812d118f5))

## [2.0.2](https://github.com/droidsolutions/semantic-release-update-file/compare/v2.0.1...v2.0.2) (2026-11-16)


### Bug Fixes

* match configured names and versions literally ([b5bb589](https://github.com/droidsolutions/semantic-release-update-file/commit/b5bb5897d9dbb7abb87bea1d5220060f43331a11))

## [2.0.1](https://github.com/droidsolutions/semantic-release-update-file/compare/v2.0.0...v2.0.1) (2026-11-16)


### Bug Fixes

* replace versions at the matched position only ([da3e1ca](https://github.com/droidsolutions/semantic-release-update-file/commit/da3e1cad8acac3a346f5b354eac78f3e98c2f44b)), closes [#1348](https://github.com/droidsolutions/semantic-release-update-file/issues/1348)

# [2.0.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.4.0...v2.0.0) (2026-09-30)


* feat!: migrate package to ES modules ([bb4a2b8](https://github.com/droidsolutions/semantic-release-update-file/commit/bb4a2b8899b0ca68547d2cf431ab1bd4ba3e867f))


### Bug Fixes

* accept v-prefixed version in pubspec.yaml ([0e3cb7f](https://github.com/droidsolutions/semantic-release-update-file/commit/0e3cb7fa39361d80c96057b00661f72d7265cbbf))
* **deps:** replace deprecated lodash.template with lodash-es ([1f18474](https://github.com/droidsolutions/semantic-release-update-file/commit/1f18474ae0753655d90ee4423d70e60ad16f42d5))
* report a missing file type only once ([f9cf696](https://github.com/droidsolutions/semantic-release-update-file/commit/f9cf6965e17afed3e8a405936f0e2b0a5047066a))
* report each configuration error separately ([780def9](https://github.com/droidsolutions/semantic-release-update-file/commit/780def9e7dd41decaab133bcc9b5ef3ab720d473))


### BREAKING CHANGES

* The package is ESM only and can no longer be loaded with
require(). semantic-release loads plugins via import() since v20, so
configurations referencing the plugin by name keep working. The minimum
Node.js version is raised to 22.14 or 24.10, matching semantic-release 25.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

# [1.4.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.3.2...v1.4.0) (2024-03-11)


### Features

* **Flutter:** allow to update versions without matching old version exactly ([3f37b4f](https://github.com/droidsolutions/semantic-release-update-file/commit/3f37b4f418c357def0f8eac40e49a680a2b8c6ae)), closes [#694](https://github.com/droidsolutions/semantic-release-update-file/issues/694)

# [1.4.0-beta.1](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.3.2...v1.4.0-beta.1) (2024-03-05)


### Features

* **Flutter:** allow to update versions without matching old version exactly ([3f37b4f](https://github.com/droidsolutions/semantic-release-update-file/commit/3f37b4f418c357def0f8eac40e49a680a2b8c6ae)), closes [#694](https://github.com/droidsolutions/semantic-release-update-file/issues/694)

## [1.3.2](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.3.1...v1.3.2) (2023-06-05)


### Bug Fixes

* **Pubspec:** correctly update prerelease ([f045c8d](https://github.com/droidsolutions/semantic-release-update-file/commit/f045c8d8b85923d69553b7a3fcd090f97d0b9980))

## [1.3.1](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.3.0...v1.3.1) (2023-03-08)


### Bug Fixes

* allow pubspec update for first release ([d2477a1](https://github.com/droidsolutions/semantic-release-update-file/commit/d2477a1aeb3995596decc0ba1d326cb57b2331e7))

# [1.3.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.2.0...v1.3.0) (2023-02-17)


### Bug Fixes

* **Pubspec:** increment build numbers greater than 9 ([9c9887d](https://github.com/droidsolutions/semantic-release-update-file/commit/9c9887d0380def5f0e5ed3ce3635be8661af2090))


### Features

* increment Flutter app build number along with its version ([0748a55](https://github.com/droidsolutions/semantic-release-update-file/commit/0748a55e70b1086a0e2a853dcd13c7c6d6167b25))

# [1.2.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.1.0...v1.2.0) (2022-05-04)


### Features

* **yaml:** update all occurences in given yaml ([2212341](https://github.com/droidsolutions/semantic-release-update-file/commit/221234167f5703fcd04684e48d76597d1e21176f))

# [1.1.0](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.0.3...v1.1.0) (2022-05-03)


### Features

* add support for updating container files ([65dcb44](https://github.com/droidsolutions/semantic-release-update-file/commit/65dcb44cfad74d9da7ae0015c24a60ae7da0769a))
* **Kubernetes:** support image tag suffixes ([67f7c05](https://github.com/droidsolutions/semantic-release-update-file/commit/67f7c0519dfd5fb0b74766b9b8701a3d5e4c85cd))

## [1.0.3](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.0.2...v1.0.3) (2021-06-09)


### Bug Fixes

* Merge pull request [#24](https://github.com/droidsolutions/semantic-release-update-file/issues/24) from droidsolutions/dependabot/npm_and_yarn/normalize-url-6.0.1 ([c8859de](https://github.com/droidsolutions/semantic-release-update-file/commit/c8859deed39457e826ae49512418c1a0fa84d0f9))

## [1.0.2](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.0.1...v1.0.2) (2021-05-18)


### Bug Fixes

* set correct package scope ([bcb191c](https://github.com/droidsolutions/semantic-release-update-file/commit/bcb191c270f1d624c96929502e23dda72b814116))

## [1.0.1](https://github.com/droidsolutions/semantic-release-update-file/compare/v1.0.0...v1.0.1) (2021-05-18)


### Bug Fixes

* configure package to be public ([3cf5fe0](https://github.com/droidsolutions/semantic-release-update-file/commit/3cf5fe02b34041e43ede5fc8cd277b60cf7d9f24))

# 1.0.0 (2021-05-18)


### Features

* initial commit ([2af9947](https://github.com/droidsolutions/semantic-release-update-file/commit/2af99479f1feecc512b05594546275a856ec0859))
