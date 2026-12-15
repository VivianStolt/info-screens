import './Status.css';

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.status
 * @param {'default' | import('../config/constants.js').RaceMode} [props.variant]
 * @param {string} [props.className]
 * @param {string} [props.role]
 * @param {boolean} [props.hide]
 */
export const Status = ({
	status,
	variant = 'default',
	className = '',
	hide = false,
	role,
}) => {
	const hidden = hide ? 'hide' : '';
	const classes = `status status--${variant} ${className} ${status ? '' : hidden}`;
	return (
		<span className={classes} role={role}>
			{status ? status : hidden}
		</span>
	);
};
