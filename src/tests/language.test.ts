import { describe, it, expect } from 'vitest';
import {
  getLanguageExtension,
  getCanonicalLanguageName,
  formatProblemNumber,
  getProblemFolderName,
} from '../utils/language';

describe('Language Utilities', () => {
  it('should map LeetCode languages to correct file extensions', () => {
    expect(getLanguageExtension('Python')).toBe('py');
    expect(getLanguageExtension('Python3')).toBe('py');
    expect(getLanguageExtension('C++')).toBe('cpp');
    expect(getLanguageExtension('Java')).toBe('java');
    expect(getLanguageExtension('TypeScript')).toBe('ts');
    expect(getLanguageExtension('Rust')).toBe('rs');
    expect(getLanguageExtension('Go')).toBe('go');
    expect(getLanguageExtension('Kotlin')).toBe('kt');
    expect(getLanguageExtension('C#')).toBe('cs');
  });

  it('should get canonical display language names', () => {
    expect(getCanonicalLanguageName('python3')).toBe('Python');
    expect(getCanonicalLanguageName('cpp')).toBe('C++');
    expect(getCanonicalLanguageName('js')).toBe('JavaScript');
    expect(getCanonicalLanguageName('ts')).toBe('TypeScript');
  });

  it('should format 4-digit problem numbers', () => {
    expect(formatProblemNumber('1')).toBe('0001');
    expect(formatProblemNumber('157')).toBe('0157');
    expect(formatProblemNumber('1024')).toBe('1024');
  });

  it('should format problem folder names correctly', () => {
    expect(getProblemFolderName('1', 'Two Sum')).toBe('0001_Two_Sum');
    expect(getProblemFolderName('157', 'Read N Characters Given Read4')).toBe('0157_Read_N_Characters_Given_Read4');
  });
});
