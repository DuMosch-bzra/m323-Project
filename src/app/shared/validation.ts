import { SchemaPath, minLength, required } from '@angular/forms/signals';

/** Inputs must be longer than three characters (R1.1, R1.7). */
export const MIN_INPUT_LENGTH = 4;

/** Reusable schema rule: field is required and longer than three characters. */
export const longerThanThreeChars = (path: SchemaPath<string>, label: string): void => {
  required(path, { message: `${label} is required.` });
  minLength(path, MIN_INPUT_LENGTH, {
    message: `${label} must be longer than three characters.`,
  });
};
