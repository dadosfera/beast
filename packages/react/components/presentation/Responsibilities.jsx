import React from 'react';

/** Separate application modules from supporting services and their optional functional equivalents. */
export function ServiceStack({
  label,
  modulesLabel,
  servicesLabel,
  equivalentLabel,
  modules,
  services,
  className,
  ...rest
}) {
  if (!modules.length && !services.length) return null;
  return (
    <figure {...rest} className={['beast-stack', className].filter(Boolean).join(' ')}>
      <figcaption>{label}</figcaption>
      {modules.length > 0 && (
        <div className="beast-stack__layer">
          <strong>{modulesLabel}</strong>
          <ul role="list">
            {modules.map(({ id, name }) => (
              <li key={id}>{name}</li>
            ))}
          </ul>
        </div>
      )}
      {services.length > 0 && (
        <div className="beast-stack__layer">
          <strong>{servicesLabel}</strong>
          <dl>
            {services.map(({ id, name, purpose, equivalent }) => (
              <div key={id}>
                <dt>{name}</dt>
                <dd>{purpose}</dd>
                {equivalent != null && (
                  <dd className="beast-stack__reference">
                    <strong>{equivalentLabel}</strong> {equivalent}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </div>
      )}
    </figure>
  );
}

/** Group each partner's role and deliverables under its own name. */
export function PartnerRoles({ label, partners, className, ...rest }) {
  if (!partners.length) return null;
  return (
    <dl {...rest} aria-label={label} className={['beast-partners', className].filter(Boolean).join(' ')}>
      {partners.map(({ id, name, role, responsibilities }) => (
        <div key={id}>
          <dt>{name}</dt>
          <dd>
            <strong>{role}</strong>
          </dd>
          {responsibilities.length > 0 && (
            <dd>
              <ul>
                {responsibilities.map((item) => (
                  <li key={item.id}>{item.content}</li>
                ))}
              </ul>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
