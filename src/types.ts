export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type Finding = {
  severity: Severity;
  ruleId: string;
  title: string;
  description: string;
  file?: string;
  line?: number;
  evidence?: string;
};

export type ScanOptions = {
  root: string;
  maxFileBytes: number;
  includeGlobs?: string[];
  excludeGlobs?: string[];
};

export type ScanReport = {
  scannedRoot: string;
  startedAt: string;
  finishedAt: string;
  filesScanned: number;
  findings: Finding[];
  riskScore: number; // 0-100
};
