import fs from "node:fs";
import { access } from "node:fs/promises";
import type { Config } from "semantic-release";
import {
  FILE_TYPE_CONTAINERFILE,
  FILE_TYPE_K8S,
  FILE_TYPE_TOML,
  FILE_TYPE_XML,
  supportedFileTypes,
} from "./supportedFileTypes.mjs";
import type { UserConfig } from "./UserConfig.mjs";

/**
 * Executes the verify step of the Semantic Release plugin.
 *
 * @param pluginConfig The Semantic Release configuration object including the configuration for this plugin.
 */
export const verify = async (pluginConfig: Config & UserConfig): Promise<void> => {
  const errors: Array<Error | string> = [];

  if (!pluginConfig.files || pluginConfig.files.length < 1) {
    errors.push(new Error("No files given, please configure at least one file to update."));
  } else {
    let index = -1;
    for (const file of pluginConfig.files) {
      index++;
      if (!file.type) {
        errors.push(`Invalid config, no type for file at index ${index} is set!`);
      } else if (!supportedFileTypes.includes(file.type)) {
        errors.push(`Invalid config, type "${file.type}" for file at index ${index} is not supported!`);
      }

      if (file.type === FILE_TYPE_K8S && !file.image) {
        errors.push(`File at index ${index} has type ${FILE_TYPE_K8S} but no image name is set.`);
      }

      if (file.type === FILE_TYPE_XML) {
        errors.push(...verifyReplacements(file.replacements, "XML"));
      }

      if (file.type === FILE_TYPE_TOML) {
        const replacementErrors = verifyReplacements(file.replacements, "TOML");
        errors.push(...replacementErrors);

        if (
          replacementErrors.length === 0 &&
          !file.replacements.every((rp) => typeof rp.key === "string" && rp.key.split(".").every(Boolean))
        ) {
          errors.push("Each TOML file replacement key must be a dotted path without empty segments!");
        }
      }

      if (file.type === FILE_TYPE_CONTAINERFILE && !file.label) {
        errors.push("Containerfiles need a label to be replaced.");
      }

      if (!file.path) {
        errors.push(`Invalid config, no path for file at index ${index} is set!`);

        continue;
      }

      for (const filepath of Array.isArray(file.path) ? file.path : [file.path]) {
        try {
          // check if we can read and write the file
          await access(filepath, fs.constants.R_OK | fs.constants.W_OK);
        } catch (_) {
          errors.push(new Error(`No write access to the file "${filepath}".`));
        }
      }
    }
  }

  if (errors.length > 0) {
    const causes = errors.map((error) => (typeof error === "string" ? new Error(error) : error));
    throw new AggregateError(causes, causes.map((error) => error.message).join("\n"));
  }
};

/**
 * Checks that replacements are an array of entries that each have a key and a value.
 *
 * @param replacements The configured replacements.
 * @param format The name of the file format, used in the error messages.
 * @returns The problems found, empty if the replacements are valid.
 */
const verifyReplacements = (replacements: unknown, format: string): string[] => {
  if (!replacements) {
    return [`${format} files must be given replacements!`];
  }

  if (!Array.isArray(replacements)) {
    return [`${format} file replacements must be an array!`];
  }

  const isComplete = (rp: unknown): boolean =>
    Object.prototype.hasOwnProperty.call(rp, "key") && Object.prototype.hasOwnProperty.call(rp, "value");

  return replacements.every(isComplete) ? [] : [`Each ${format} file replacement must have a key and a value set!`];
};
