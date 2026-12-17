import { RocketIcon } from "@sanity/icons/Rocket";
import {
	Badge,
	Box,
	Button,
	Card,
	Flex,
	Heading,
	Stack,
	Text,
	TextInput,
} from "@sanity/ui";
import { useCallback, useEffect, useState } from "react";
import { type Tool, useClient } from "sanity";

interface DeployTriggerDoc {
	triggeredAt?: string;
	note?: string;
}

function formatTimestamp(iso?: string): string {
	if (!iso) return "No rebuilds triggered yet";
	return new Date(iso).toLocaleString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		timeZone: "Asia/Jakarta",
		timeZoneName: "short",
	});
}

function DeployToolView() {
	const client = useClient({ apiVersion: "2025-05-01" });
	const [lastDeploy, setLastDeploy] = useState<DeployTriggerDoc | null>(null);
	const [note, setNote] = useState("");
	const [status, setStatus] = useState<
		"idle" | "loading" | "success" | "error"
	>("idle");
	const [errorMsg, setErrorMsg] = useState<string | null>(null);

	const loadLastDeploy = useCallback(async () => {
		try {
			const doc = await client.fetch<DeployTriggerDoc | null>(
				'*[_id == "deployTrigger"][0]{ triggeredAt, note }',
			);
			setLastDeploy(doc);
		} catch {
			// Ignore initial fetch errors; user can still trigger deploy
		}
	}, [client]);

	useEffect(() => {
		void loadLastDeploy();
	}, [loadLastDeploy]);

	const handleDeploy = async () => {
		setStatus("loading");
		setErrorMsg(null);
		const triggeredAt = new Date().toISOString();
		const trimmedNote = note.trim();

		try {
			await client.createOrReplace({
				_id: "deployTrigger",
				_type: "deployTrigger",
				triggeredAt,
				...(trimmedNote ? { note: trimmedNote } : {}),
			});
			setLastDeploy({ triggeredAt, note: trimmedNote || undefined });
			setNote("");
			setStatus("success");
		} catch (err) {
			setErrorMsg(
				err instanceof Error
					? err.message
					: "Could not trigger a website rebuild.",
			);
			setStatus("error");
		}
	};

	return (
		<Box padding={5} style={{ maxWidth: 640, margin: "0 auto" }}>
			<Card padding={5} radius={3} shadow={1} border>
				<Stack gap={5}>
					<Flex align="center" justify="space-between" gap={3}>
						<Stack gap={2}>
							<Heading as="h1" size={2}>
								Rebuild Website
							</Heading>
							<Text size={1} muted>
								Publish all recent changes from the production dataset to
								afaqtafsir.id.
							</Text>
						</Stack>
						<Badge tone="positive">Production</Badge>
					</Flex>

					<Card padding={4} radius={2} tone="transparent" border>
						<Stack gap={2}>
							<Text size={1} weight="semibold">
								Last triggered
							</Text>
							<Text size={1} muted>
								{formatTimestamp(lastDeploy?.triggeredAt)}
							</Text>
							{lastDeploy?.note && (
								<Text size={1} muted>
									Note: {lastDeploy.note}
								</Text>
							)}
						</Stack>
					</Card>

					<Stack gap={2}>
						<Text as="label" htmlFor="deploy-note" size={1} weight="semibold">
							Short note (optional)
						</Text>
						<TextInput
							id="deploy-note"
							value={note}
							onChange={(event) => setNote(event.currentTarget.value)}
							placeholder="Example: Publish two new Mufassir Summit articles"
							disabled={status === "loading"}
						/>
					</Stack>

					<Flex align="center" gap={3}>
						<Button
							icon={RocketIcon}
							text={
								status === "loading"
									? "Triggering rebuild…"
									: "Rebuild Website Now"
							}
							tone="primary"
							onClick={handleDeploy}
							disabled={status === "loading"}
						/>
					</Flex>

					{status === "success" && (
						<Card padding={3} radius={2} tone="positive" border>
							<Text size={1}>
								Rebuild requested. The website will update in about 15–30
								seconds via Cloudflare Workers Builds.
							</Text>
						</Card>
					)}

					{status === "error" && errorMsg && (
						<Card padding={3} radius={2} tone="critical" border>
							<Text size={1}>{errorMsg}</Text>
						</Card>
					)}
				</Stack>
			</Card>
		</Box>
	);
}

export const deployTool: Tool = {
	name: "deploy",
	title: "Deploy",
	icon: RocketIcon,
	component: DeployToolView,
};
