import { Text } from './Text.jsx';
import './List.css';

/**
 * @param {object} props
 * @param {Array<{ id: string | number }>} props.list
 * @param {(item: any) => import('react').ReactNode} props.renderItem
 * @param {'drivers'} [props.variant]
 * @param {string} [props.className]
 * @param {string} [props.role]
 * @param {(item: any) => string | number} [props.getKey]
 */
export const List = ({
	list,
	getKey,
	renderItem,
	variant,
	className = '',
	role,
}) => {
	const classes = [variant && `list list--${variant}`, className]
		.filter(Boolean)
		.join(' ');

	const items = list.map((item, index) => (
		<Text
			key={getKey ? getKey(item) : index}
			Tag="li"
			role={role ? 'presentation' : undefined}
		>
			{renderItem(item)}
		</Text>
	));
	return (
		<Text Tag="ul" className={classes} role={role}>
			{items}
		</Text>
	);
};
