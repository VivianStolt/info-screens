import { SessionHeader } from './SessionHeader.jsx';
import { Status } from './Status.jsx';
import { Tile } from './Tile.jsx';

export const SessionCard = ({
	session,
	selected = false,
	onSelect,
	status,
}) => {
	const statuses = status(session.id)?.map((status) => (
		<Status key={status.id} status={status.status} />
	));
	return (
		<Tile
			role="tab"
			size="sm"
			className="tile--justify-between tile--flex-row"
			selected={selected}
			onClick={() => onSelect(session.id)}
		>
			<SessionHeader session={session} size="sm" />
			{statuses}
		</Tile>
	);
};
