import { Button, Divider, Typography } from "@course/ui";
import { useAppContext } from "./contexts/AppContext";
import { useNavigate, useParams } from "react-router";
import { VideosTable } from "./components/tables/VideosTable";
import { useEffect } from "react";

export function Course() {
	const params = useParams();
	const navigate = useNavigate();
	const { app } = useAppContext();

	useEffect(() => {
		if (!app.user) {
			navigate("/");
			return;
		}
	}, [app.user, navigate]);

	if (!app.courses) return null;
	if (!app.courses.items) return null;

	const course = app.courses.items.find(({ slug }) => slug === params.slug);
	if (!course) {
		return (
			<main className="px-3 h-screen flex flex-col bg-[#0b0809] text-white">
				<div className="max-w-4xl w-full mx-auto flex flex-col gap-2 py-6">
					Course not found.
				</div>
			</main>
		);
	}

	return (
		<main className="h-screen flex flex-col bg-[#0b0809] text-white">
			<header className="flex justify-center mb-1 p-3 bg-black">
				<div className="max-w-4xl w-full flex gap-3 items-center">
					<Button
						bg="black"
						className="font-medium text-sm py-1 h-fit"
						onClick={() => navigate(-1)}
					>
						Back
					</Button>

					<Typography.Heading className="font-semibold text-[1rem] md:text-[1rem]">
						Course details
					</Typography.Heading>
				</div>
			</header>

			<div className="max-w-4xl w-full mx-auto flex flex-col gap-2 py-6 px-3 ">
				<img
					src={course.thumbnail}
					alt={course.title}
					height={72}
					width={72}
					className="rounded-lg mb-2"
				/>

				<header className="flex items-center justify-between mb-2">
					<Typography.Heading className="font-bold text-[1rem] md:text-[1rem]">
						{course?.title}
					</Typography.Heading>

					<Button bg="black" className="font-medium text-sm">
						Edit
					</Button>
				</header>

				<Typography.Paragraph className="whitespace-pre-wrap">
					{course.description}
				</Typography.Paragraph>

				<Divider className="my-20" />

				<VideosTable />
			</div>
		</main>
	);
}
