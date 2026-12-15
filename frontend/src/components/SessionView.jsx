import { useState } from 'react';
import { MAX_NAME_LENGTH } from '../config/constants.js';
import { AddDriverIcon } from '../icons/AddDriverIcon.jsx';
import { BinIcon } from '../icons/BinIcon.jsx';
import { CloseIcon } from '../icons/CloseIcon.jsx';
import { PenIcon } from '../icons/PenIcon.jsx';
import { PlusIcon } from '../icons/PlusIcon.jsx';
import { Button } from './Button.jsx';
import { Input } from './Input.jsx';
import { SessionHeader } from './SessionHeader.jsx';
import { Status } from './Status.jsx';
import { Text } from './Text.jsx';
import './SessionView.css';
import { ArrowRightIcon } from '../icons/ArrowRightIcon.jsx';
import { Table } from './Table.jsx';

export const SessionView = ({
	session,
	onConfirm,
	onAddDriver,
	onRemoveDriver,
	onEditDriver,
	inputError,
}) => {
	const [editingDriver, setEditingDriver] = useState(null);

	const handleEditDriver = (e, driverID) => {
		e.preventDefault();
		const newName = new FormData(e.target).get('edit-driver');
		onEditDriver(driverID, newName);
		e.target.reset();
		setEditingDriver(null);
	};

	const handleSubmit = (event) => {
		event.preventDefault();
		const name = new FormData(event.target).get('driver');
		onAddDriver(name);
		event.target.reset();
	};
	const columns = [
		{
			key: 'car',
			title: 'Car',
			headerClassName: 'driver-table__car',
			className: 'driver-table__car',
			render: (driver) => (
				<Text Tag="span" className="car-number">
					{driver.car}
				</Text>
			),
		},
		{
			key: 'name',
			title: 'Driver name',
			className: 'driver-table__name',
			render: (driver) =>
				editingDriver === driver.car ? (
					<>
						<Button
							arialabel="Cancel edit"
							onClick={() => setEditingDriver(null)}
							icon={<CloseIcon />}
							variant="ghost"
						/>
						<form
							className="input-group input-group--sm"
							onSubmit={(e) => handleEditDriver(e, driver.car)}
						>
							<Input
								name="edit-driver"
								variant="bare"
								placeholder={driver.name}
								maxLength={MAX_NAME_LENGTH}
								hideLabel
							>
								New name for car {driver.car}
							</Input>
							<Button
								arialabel="Edit driver name"
								type="submit"
								variant="ghost"
								icon={<ArrowRightIcon />}
							/>
						</form>
					</>
				) : (
					<>
						<Button
							arialabel="Edit driver"
							onClick={() => setEditingDriver(driver.car)}
							icon={<PenIcon />}
							variant="ghost"
						/>
						<Text Tag="p" className="driver">
							{driver.name}
						</Text>
					</>
				),
		},
		{
			key: 'actions',
			title: (
				<Text Tag="span" className="visually-hidden">
					Actions
				</Text>
			),
			headerClassName: 'driver-table__actions',
			className: 'driver-table__actions',
			render: (driver) => (
				<Text Tag="div" className="driver-table__buttons">
					<Button
						type="button"
						arialabel="Remove driver"
						onClick={() => onRemoveDriver(driver.car)}
						icon={<BinIcon />}
						variant="ghost"
					/>
				</Text>
			),
		},
	];

	return (
		<Text Tag="section" className="session-view card stack" role="tabpanel">
			<Text Tag="div" className="session-view__header">
				<SessionHeader session={session} />
				<Text Tag="div" className="session-view__add-driver stack stack--sm">
					<form className="input-group fill" onSubmit={handleSubmit}>
						<Input
							name="driver"
							variant="bare"
							placeholder="Add driver"
							maxLength={MAX_NAME_LENGTH}
							hideLabel
							icon={<AddDriverIcon />}
						>
							Add driver
						</Input>
						<Button
							arialabel="Add driver"
							type="submit"
							variant="ghost"
							icon={<PlusIcon />}
						/>
					</form>
					<Status variant="danger" role="alert" hide status={inputError} />
				</Text>
				<Button
					arialabel="Delete session"
					onClick={() => onConfirm('delete')}
					variant="ghost"
					icon={<CloseIcon />}
				/>
			</Text>
			<div className="driver-table__scroll">
				<Table
					className="driver-table"
					columns={columns}
					rows={session.drivers}
					getRowKey={(driver) => driver.car}
				/>
			</div>
		</Text>
	);
};
