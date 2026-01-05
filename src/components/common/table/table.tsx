import React from 'react';
import './Table.css';

interface TableColumn {
  header: string;
  accessor: string;
  label?: string | React.ReactNode;
  width?: string;
  center?: boolean;
  cell?: (row: any) => React.ReactElement;
}

interface TableRow {
  [key: string]: any;
}

interface TableProps {
  columns: TableColumn[];
  data: TableRow[];
  tableWidth?: string;
}

const Table: React.FC<TableProps> = ({ columns, data, tableWidth }) => {
  return (
    <div className="table-wrapper">
      <table className={`custom-table ${tableWidth ? tableWidth : 'w-full'}`}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={index}
                style={{ width: column.width }}
                className={column.center ? 'center' : ''}
              >
                {column.label || column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data?.length ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className={column.center ? 'center' : ''}
                  >
                    {column.cell ? column.cell(row) : row[column.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="no-data">
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
