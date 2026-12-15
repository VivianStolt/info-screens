import { Text } from './Text.jsx';
import './Table.css';

/**
 * @param {object} props
 * @param {Array<{ key: string, title: import('react').ReactNode, className?: string, headerClassName?: string, render?: (row: any) => import('react').ReactNode }>} props.columns
 * @param {Array<any>} props.rows
 * @param {(row: any) => string | number} [props.getRowKey]
 * @param {'screen'} [props.variant]
 * @param {string} [props.className]
 */
export const Table = ({
	columns,
	rows,
	getRowKey,
	variant,
	className = '',
}) => {
	const classes = [variant && `table table--${variant}`, className]
		.filter(Boolean)
		.join(' ');

	return (
		<Text Tag="table" className={classes}>
			<Text Tag="thead">
				<Text Tag="tr">
					{columns.map((col) => (
						<Text
							key={col.key}
							Tag="th"
							variant="label"
							className={col.headerClassName}
						>
							{col.title}
						</Text>
					))}
				</Text>
			</Text>
			<Text Tag="tbody">
				{rows.map((row, index) => (
					<Text key={getRowKey ? getRowKey(row) : index} Tag="tr">
						{columns.map((col) => (
							<Text key={col.key} Tag="td" className={col.className}>
								{col.render ? col.render(row) : row[col.key]}
							</Text>
						))}
					</Text>
				))}
			</Text>
		</Text>
	);
};
