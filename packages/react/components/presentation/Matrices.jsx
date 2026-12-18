import React from 'react';

function Matrix({ caption, rowHeader, columns, rows, missing, variant, className, ...rest }) {
  if (!rows.length) return null;
  return (
    <table {...rest} className={['beast-matrix', 'beast-matrix--' + variant, className].filter(Boolean).join(' ')}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{rowHeader}</th>
          {columns.map((column, index) => (
            <th key={index} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, label, values }) => (
          <tr key={id}>
            <th scope="row">{label}</th>
            {columns.map((_, index) => (
              <td key={index}>{values[index] ?? missing}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Compare the same criteria across two states. Each row keeps both descriptions together. */
export function StateComparison({ currentLabel, futureLabel, rows, ...props }) {
  return (
    <Matrix
      {...props}
      variant="states"
      columns={[currentLabel, futureLabel]}
      rows={rows.map(({ id, label, current, future }) => ({ id, label, values: [current, future] }))}
    />
  );
}

/** Show three caller-defined horizons in order. Values are already formatted and never aggregated. */
export function HorizonMetrics({ horizons, ...props }) {
  return <Matrix {...props} variant="metrics" columns={horizons} />;
}
