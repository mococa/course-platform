/* ---------- External ---------- */
import { useEffect, useRef, useState } from "react";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- UI ---------- */
import { Button, Dialog, Input } from "@course/ui";

/**
 * @description
 * Dialog component for creating a new video.
 * It includes form fields for video details and
 * handles the creation process.
 *
 * @param onCreate - Function to call when the video is created.
 * @param open - Boolean to control the dialog visibility.
 * @param setOpen - Function to set the dialog visibility state.
 *
 * @returns JSX for the CreateVideoDialog component.
 */
export function CreateVideoDialog({
	onCreate,
	open,
	setOpen,
}: CreateVideoDialogProps) {
	/* ---------- Refs ---------- */
	const ref = useRef<HTMLDialogElement>(null);

	/* ---------- States ---------- */
	const [title, setTitle] = useState("");
	const [thumbnail, setThumbnail] = useState("");
	const [description, setDescription] = useState("");

	/* ---------- Effects ---------- */
	useEffect(() => {
		if (!ref.current) return;
		if (!open) return;

		ref.current.showModal();
	}, [open]);

	/* ---------- Handlers ---------- */
	/**
	 * @description
	 * Handles resetting the form fields and closes
	 * the dialog afterwards.
	 */
	const handleClose = () => {
		setTitle("");
		setThumbnail("");
		setDescription("");
		setOpen(false);
		ref.current?.close();
	};

	return (
		<Dialog.Wrapper {...{ ref }} onCancel={handleClose}>
			<Dialog.Header onClose={handleClose}>Create Video</Dialog.Header>

			<form
				onSubmit={async (e) => {
					e.preventDefault();
					e.stopPropagation();
					await onCreate({
						title,
						thumbnail,
						description,
						slug: title.toLowerCase().replace(/\s+/g, "-"),
					});

					handleClose();
				}}
			>
				<div className="flex flex-col gap-4 px-6">
					<div className="flex items-center gap-2 w-full">
						<Input.Text
							id="title"
							placeholder="Setting up Node.JS"
							label="Title"
							value={title}
							setValue={setTitle}
							required
						/>

						<Input.Text
							id="thumbnail"
							label="Thumbnail URL"
							value={thumbnail}
							setValue={setThumbnail}
							required
						/>
					</div>

					<Input.Textarea
						id="description"
						label="Description"
						placeholder={"In this episode we go through..."}
						value={description}
						setValue={setDescription}
						required
					/>
				</div>

				<Dialog.Footer>
					<Button
						type="button"
						bg="black"
						className="font-medium text-sm"
						onClick={() => ref.current?.close()}
					>
						Close
					</Button>

					<Button type="submit" bg="magenta" className="font-medium text-sm">
						Create
					</Button>
				</Dialog.Footer>
			</form>
		</Dialog.Wrapper>
	);
}

interface CreateVideoDialogProps {
	/** Open state */
	open: boolean;
	/** Open state setter */
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	/** Function to actually create a video based on the fields in the component  */
	onCreate: (
		video: Pick<Models.Video, "title" | "description" | "thumbnail" | "slug">,
	) => void | Promise<void>;
}
