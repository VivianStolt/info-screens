import { useEffect, useState } from 'react';
import { FullscreenIcon } from '../icons/FullscreenIcon';
import { Button } from './Button';
import './FullscreenButton.css';

export const FullscreenButton = ({ position = 'top-right' }) => {
	const [isFullscreen, setIsFullscreen] = useState(false);
	const enterFullscreen = () => document.documentElement.requestFullscreen();
	useEffect(() => {
		const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
		document.addEventListener('fullscreenchange', onChange);
		return () => document.removeEventListener('fullscreenchange', onChange);
	}, []);
	if (isFullscreen || !document.fullscreenEnabled) {
		return null;
	}
	const classes = `fullscreen fullscreen--${position}`;
	return (
		<Button
			className={classes}
			size="sm"
			onClick={enterFullscreen}
			icon={<FullscreenIcon />}
		>
			Full Screen
		</Button>
	);
};
