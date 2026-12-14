import { socket } from '../socket.js';

export const LapLineTracker = () => {
	return (
		<div>
			{Array.from({ length: 8 }, (_, index) => {
				const buttonNumber = index + 1;

				return (
					<button
						key={buttonNumber}
						type="button"
						onClick={() => socket.emit('laplinetracker:addLap', buttonNumber)}
					>
						{buttonNumber}
					</button>
				);
			})}
		</div>
	);
};
