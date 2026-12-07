import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { defineArrayMember, defineField, defineType } from "sanity";

export const table = defineType({
	name: "table",
	title: "Tabel",
	type: "object",
	icon: ThLargeIcon,
	fields: [
		defineField({
			name: "headerRows",
			title: "Jumlah Baris Header",
			type: "number",
			initialValue: 1,
		}),
		defineField({
			name: "rows",
			title: "Baris",
			type: "array",
			of: [
				defineArrayMember({
					type: "object",
					name: "row",
					fields: [
						defineField({
							name: "cells",
							title: "Sel",
							type: "array",
							of: [
								defineArrayMember({
									type: "object",
									name: "cell",
									fields: [
										defineField({
											name: "value",
											title: "Isi Sel",
											type: "array",
											of: [
												defineArrayMember({
													type: "block",
													styles: [{ title: "Normal", value: "normal" }],
													lists: [],
													marks: {
														decorators: [
															{ title: "Bold", value: "strong" },
															{ title: "Italic", value: "em" },
															{ title: "Underline", value: "underline" },
															{ title: "Superscript", value: "superscript" },
															{ title: "Code", value: "code" },
														],
														annotations: [
															{
																name: "link",
																title: "Tautan",
																type: "object",
																fields: [
																	defineField({
																		name: "href",
																		title: "URL",
																		type: "url",
																		validation: (rule) =>
																			rule
																				.uri({
																					scheme: ["http", "https", "mailto"],
																				})
																				.required(),
																	}),
																	defineField({
																		name: "openInNewTab",
																		title: "Buka di tab baru",
																		type: "boolean",
																		initialValue: true,
																	}),
																],
															},
														],
													},
												}),
											],
										}),
									],
								}),
							],
						}),
					],
				}),
			],
		}),
	],
});
