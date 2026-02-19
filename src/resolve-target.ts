import fs from 'node:fs/promises';
import path from 'node:path';

export type ResolveResult =
  | { kind: 'resolved'; path: string }
  | { kind: 'ambiguous'; choices: string[] }
  | { kind: 'missing' };

const DEFAULT_SEARCH_DIRS = ['.', './skills', './test/fixtures'];

/**
 * Resolve a target that can be either:
 * - An explicit path (relative or absolute)
 * - A skill name to search in default directories
 */
export async function resolveTarget(target: string, searchDirs: string[] = DEFAULT_SEARCH_DIRS): Promise<ResolveResult> {
  const cwd = process.cwd();
  
  // First, try as explicit path
  const absolutePath = path.isAbsolute(target) ? target : path.resolve(cwd, target);
  
  try {
    const stat = await fs.stat(absolutePath);
    if (stat.isDirectory()) {
      return { kind: 'resolved', path: absolutePath };
    }
    // If it's a file, resolve to its directory
    if (stat.isFile()) {
      return { kind: 'resolved', path: path.dirname(absolutePath) };
    }
  } catch {
    // Path doesn't exist, continue to name search
  }
  
  // If target contains path separators, it's likely a path that doesn't exist
  if (target.includes('/') || target.includes('\\')) {
    return { kind: 'missing' };
  }
  
  // Search for skill by name in default directories
  const matches: string[] = [];
  
  for (const searchDir of searchDirs) {
    const absSearchDir = path.isAbsolute(searchDir) ? searchDir : path.resolve(cwd, searchDir);
    
    try {
      const entries = await fs.readdir(absSearchDir, { withFileTypes: true });
      
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        
        // Match exact name or name starting with the target
        if (entry.name === target || entry.name.toLowerCase() === target.toLowerCase()) {
          matches.push(path.join(absSearchDir, entry.name!));
        }
      }
    } catch {
      // Skip directories that don't exist
    }
  }
  
  if (matches.length === 0) {
    return { kind: 'missing' };
  }
  
  if (matches.length === 1) {
    return { kind: 'resolved', path: matches[0]! };
  }
  
  // Multiple matches - return ambiguous
  return { kind: 'ambiguous', choices: matches };
}
