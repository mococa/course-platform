/* ---------- External ---------- */
import { useEffect, useRef, useState } from "react";

/* ---------- Models ---------- */
import type { Models } from "@course/models";

/* ---------- UI ---------- */
import { Button, Dialog, Input } from "@course/ui";

/**
 * @description
 * Dialog component for creating a new course.
 * It includes form fields for course details and
 * handles the creation process.
 *
 * @param onCreate - Function to call when the course is created.
 * @param open - Boolean to control the dialog visibility.
 * @param setOpen - Function to set the dialog visibility state.
 *
 * @returns JSX for the CreateCourseDialog component.
 */
export function CreateCourseDialog({
	onCreate,
	open,
	setOpen,
}: CreateCourseDialogProps) {
	/* ---------- Refs ---------- */
	const ref = useRef<HTMLDialogElement>(null);

	/* ---------- States ---------- */
	const [title, setTitle] = useState("");
	const [thumbnail, setThumbnail] = useState("");
	const [technology, setTechnology] = useState("");
	const [description, setDescription] = useState("");
	const [previewUrl, setPreviewUrl] = useState("");
	const [price, setPrice] = useState("");
	const [tags, setTags] = useState<string[]>([]);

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
		console.log("handle closed");
		setTitle("");
		setThumbnail("");
		setTechnology("");
		setDescription("");
		setPreviewUrl("");
		setPrice("");
		setTags([]);
		setOpen(false);
		ref.current?.close();
	};

	return (
		<Dialog.Wrapper {...{ ref }} onCancel={handleClose}>
			<Dialog.Header onClose={handleClose}>Create Course</Dialog.Header>

			<form
				onSubmit={async (e) => {
					e.preventDefault();
					e.stopPropagation();
					await onCreate({
						title,
						thumbnail,
						technology,
						description,
						previewUrl,
						price: Number(price),
						slug: title.toLowerCase().replace(/\s+/g, "-"),
						tags,
					});

					handleClose();
				}}
			>
				<div className="flex flex-col gap-4 px-6">
					<div className="flex items-center gap-2 w-full">
						<Input.Text
							id="title"
							placeholder="Infrastructure With Pulumi"
							label="Title"
							value={title}
							setValue={setTitle}
							required
						/>

						<Input.Text
							id="technology"
							placeholder="Pulumi"
							label="Technology"
							value={technology}
							setValue={setTechnology}
						/>
					</div>

					<div className="flex items-center gap-2 w-full">
						<Input.Text
							id="thumbnail"
							label="Thumbnail URL"
							value={thumbnail}
							setValue={setThumbnail}
						/>

						<Input.Text
							id="previewUrl"
							label="Preview URL"
							value={previewUrl}
							setValue={setPreviewUrl}
						/>
					</div>

					<Input.Text
						id="price"
						label="Price"
						value={price}
						setValue={setPrice}
					/>

					<Input.Textarea
						id="description"
						label="Description"
						placeholder={"Learn how to...\n\nIdeal for developers and..."}
						value={description}
						setValue={setDescription}
					/>

					<Input.Tag
						tags={tags}
						setTags={setTags}
						placeholder="e.g Concept, DevOps..."
						label="Tags"
						id="tag"
					/>
				</div>

				<Dialog.Footer>
					<Button
						type="button"
						bg="black"
						className="font-medium text-sm"
						onClick={handleClose}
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

interface CreateCourseDialogProps {
	/** Open state */
	open: boolean;
	/** Open state setter */
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	/** Function to actually create a course based on the fields in the component  */
	onCreate: (
		course: Pick<
			Models.Course,
			| "title"
			| "thumbnail"
			| "technology"
			| "description"
			| "previewUrl"
			| "price"
			| "slug"
		> & { tags: string[] },
	) => void | Promise<void>;
}
