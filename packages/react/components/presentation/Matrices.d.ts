import * as React from 'react';

interface MatrixProps
  extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'children' | 'dangerouslySetInnerHTML'> {
  /** Accessible title displayed above the table. */
  caption: string;
  /** Column heading for the row labels. */
  rowHeader: React.ReactNode;
  /** Replacement for null or undefined cells. Zero is preserved. */
  missing: React.ReactNode;
}

interface Row {
  id: string;
  label: React.ReactNode;
}

type Triple = readonly [React.ReactNode, React.ReactNode, React.ReactNode];

export interface StateComparisonProps extends MatrixProps {
  currentLabel: React.ReactNode;
  futureLabel: React.ReactNode;
  rows: readonly (Row & { current: React.ReactNode; future: React.ReactNode })[];
}

export interface HorizonMetricsProps extends MatrixProps {
  horizons: Triple;
  rows: readonly (Row & { values: Triple })[];
}

/** Compare two descriptions per criterion, or render nothing for an empty list. */
export function StateComparison(props: StateComparisonProps): React.ReactElement | null;
/** Display one value per horizon in the supplied order, without computing totals. */
export function HorizonMetrics(props: HorizonMetricsProps): React.ReactElement | null;
