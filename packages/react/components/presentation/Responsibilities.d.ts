import * as React from 'react';

type Surface<T> = Omit<React.HTMLAttributes<T>, 'children' | 'dangerouslySetInnerHTML'>;

interface NamedItem {
  /** Stable key, unique among siblings. */
  id: string;
  name: React.ReactNode;
}

export interface ServiceStackProps extends Surface<HTMLElement> {
  label: string;
  modulesLabel: React.ReactNode;
  servicesLabel: React.ReactNode;
  /** A visible qualifier for each optional functional comparison. */
  equivalentLabel: React.ReactNode;
  modules: readonly NamedItem[];
  services: readonly (NamedItem & { purpose: React.ReactNode; equivalent?: React.ReactNode })[];
}

export interface PartnerRolesProps extends Surface<HTMLDListElement> {
  label: string;
  partners: readonly (NamedItem & {
    role: React.ReactNode;
    responsibilities: readonly { id: string; content: React.ReactNode }[];
  })[];
}

/** Render only populated layers. A service may omit its reference. */
export function ServiceStack(props: ServiceStackProps): React.ReactElement | null;
/** Render one term per partner with its role and optional list of responsibilities. */
export function PartnerRoles(props: PartnerRolesProps): React.ReactElement | null;
