import { Text } from './Text.jsx';
import './Input.css';

/**
 * @param {object} props
 * @param {import('react').ReactNode} [props.children]
 * @param {string} [props.className]
 * @param {'plain' | 'pill' | 'bare'} [props.variant]
 * @param {string} props.name
 * @param {boolean} [props.hideLabel]
 * @param {string} [props.placeholder]
 * @param {'text' | 'password' | 'email' | 'tel' | 'url' | 'search' | 'radio'} [props.type]
 * @param {string} [props.value]
 * @param {boolean} [props.checked]
 * @param {number} [props.maxLength]
 * @param {import('react').ReactNode} [props.icon]
 */
export const Input = ({
	children,
	type = 'text',
	name,
	className = '',
	variant = 'plain',
	hideLabel = false,
	placeholder,
	value,
	checked = false,
	maxLength,
	icon = null,
}) => {
	const classes = `input input--${variant} ${className}`;
	return (
		<Text Tag="label" className={classes}>
			<input
				type={type}
				name={name}
				value={value}
				defaultChecked={checked}
				placeholder={placeholder}
				maxLength={maxLength}
			/>
			{icon}
			<Text Tag="span" className={hideLabel ? 'visually-hidden' : ''}>
				{children}
			</Text>
		</Text>
	);
};
