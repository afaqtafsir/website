import { RocketIcon } from "@sanity/icons/Rocket";
import { defineField, defineType } from "sanity";

export const deployTrigger = defineType({
	name: "deployTrigger",
	title: "Deploy Trigger",
	type: "document",
	icon: RocketIcon,
	fields: [
		defineField({
			name: "triggeredAt",
			title: "Last Triggered At",
			type: "datetime",
			readOnly: true,
		}),
		defineField({
			name: "note",
			title: "Note",
			type: "string",
			readOnly: true,
		}),
	],
});
