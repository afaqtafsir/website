import {
	access,
	mkdir,
	mkdtemp,
	readFile,
	rename,
	rm,
	writeFile,
} from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const snapshots = join(root, ".wrangler", "prod-snapshots");
const currentSnapshot = join(snapshots, "current");
const productionUrl = "https://www.afaqtafsir.id";
const loopback = "127.0.0.1";
const startupTimeoutMs = 120_000;
const shutdown = new AbortController();

function runCli(args, env, stdout = "inherit") {
	return Bun.spawn(["bun", "run", "--no-env-file", "--no-install", ...args], {
		cwd: root,
		env,
		stdin: "ignore",
		stdout,
		stderr: "inherit",
		signal: shutdown.signal,
	});
}

function startLocalServer(directory, port) {
	return runCli(
		[
			"astro",
			"dev",
			"--ignore-lock",
			"--host",
			loopback,
			"--port",
			String(port),
		],
		{
			...process.env,
			ASTRO_DEV_BACKGROUND: "0",
			AFAQ_PROD_SNAPSHOT_DIR: directory,
			CLOUDFLARE_ENV: "",
			EMDASH_TOKEN: "",
			EMDASH_HEADERS: "",
		},
	);
}

async function transfer(args, env = process.env) {
	const child = runCli(["emdash", "site", ...args, "--json"], env, "pipe");
	const [output, exitCode] = await Promise.all([
		new Response(child.stdout).text(),
		child.exited,
	]);
	shutdown.signal.throwIfAborted();
	const result = output.trim() ? JSON.parse(output) : {};
	if (exitCode !== 0) {
		if (result.plan?.blockers?.length) {
			throw new Error(
				`Import plan blocked this snapshot. ${JSON.stringify(result.plan.blockers)}`,
			);
		}
		throw new Error(
			result.error?.message ??
				`EmDash ${args[0]} exited with code ${exitCode}.`,
		);
	}
	return result;
}

async function waitForLocalUrl(server, directory) {
	const deadline = Date.now() + startupTimeoutMs;
	while (Date.now() < deadline) {
		shutdown.signal.throwIfAborted();
		if (server.exitCode !== null) {
			throw new Error(
				`Astro exited before the snapshot server was ready (code ${server.exitCode}).`,
			);
		}
		try {
			const port = Number(await readFile(join(directory, "port"), "utf8"));
			if (Number.isInteger(port) && port > 0 && port <= 65535) {
				return `http://${loopback}:${port}`;
			}
		} catch (error) {
			if (error.code !== "ENOENT") throw error;
		}
		await Bun.sleep(100);
	}
	throw new Error("Timed out waiting for the local snapshot server.");
}

async function importSnapshot(archive, directory) {
	const server = startLocalServer(directory, 0);
	try {
		const url = await waitForLocalUrl(server, directory);
		const setup = await fetch(
			`${url}/_emdash/api/setup/dev-bypass?content=0&token`,
			{
				method: "POST",
				headers: { "X-EmDash-Request": "1" },
				redirect: "error",
				signal: AbortSignal.any([
					shutdown.signal,
					AbortSignal.timeout(startupTimeoutMs),
				]),
			},
		);
		if (!setup.ok)
			throw new Error(`Local EmDash setup failed (HTTP ${setup.status}).`);
		const { data } = await setup.json();
		if (!data?.token)
			throw new Error("Local EmDash setup returned no admin token.");

		const localEnv = {
			...process.env,
			EMDASH_TOKEN: data.token,
			EMDASH_HEADERS: "",
		};
		const importArgs = ["import", archive, "--url", url];
		console.log("Analyzing the import into the fresh local site...");
		const plan = await transfer([...importArgs, "--analyze"], localEnv);
		if (!plan.executable || !/^sha256:[a-f0-9]{64}$/.test(plan.planDigest)) {
			throw new Error("EmDash returned no executable import plan.");
		}
		for (const warning of plan.plan.warnings ?? []) {
			console.warn(`EmDash import warning: ${JSON.stringify(warning)}`);
		}
		console.log("Importing and verifying the local snapshot...");
		const result = await transfer(
			[...importArgs, "--plan", plan.planDigest, "--confirm"],
			localEnv,
		);
		if (
			!result.receiptDigestValid ||
			result.receipt?.verification !== "verified"
		) {
			throw new Error("EmDash returned no verified import receipt.");
		}
	} finally {
		if (server.exitCode === null) server.kill();
		await server.exited;
	}
}

async function syncSnapshot() {
	await mkdir(snapshots, { recursive: true, mode: 0o700 });
	const directory = await mkdtemp(join(snapshots, "snapshot-"));
	const archive = join(directory, "site.emdash");
	try {
		console.log(`Exporting EmDash content and media from ${productionUrl}...`);
		await transfer([
			"export",
			"--url",
			productionUrl,
			"--output",
			archive,
			"--no-comments",
		]);
		await importSnapshot(archive, directory);
		await rm(archive);
		const nextSnapshot = join(directory, "current");
		await writeFile(nextSnapshot, `${basename(directory)}\n`);
		shutdown.signal.throwIfAborted();
		await rename(nextSnapshot, currentSnapshot);
	} catch (error) {
		await rm(directory, { recursive: true, force: true }).catch(
			(cleanupError) => {
				console.warn(
					`Could not remove the incomplete snapshot: ${cleanupError.message}`,
				);
			},
		);
		throw error;
	}
	console.log("Snapshot ready. Run bun run dev:prod to preview it.");
}

async function serveSnapshot() {
	const name = (
		await readFile(currentSnapshot, "utf8").catch((error) => {
			if (error.code === "ENOENT")
				throw new Error("Create a snapshot first with bun run sync:prod.");
			throw error;
		})
	).trim();
	if (!/^snapshot-[a-zA-Z0-9]+$/.test(name)) {
		throw new Error(
			"Invalid snapshot pointer. Run bun run sync:prod to create a fresh snapshot.",
		);
	}
	const directory = join(snapshots, name);
	await access(join(directory, "state")).catch((error) => {
		if (error.code === "ENOENT")
			throw new Error(
				"The snapshot state is missing. Run bun run sync:prod again.",
			);
		throw error;
	});
	const server = startLocalServer(directory, 4322);
	process.exitCode = await server.exited;
}

const [command, ...args] = process.argv.slice(2);
if (args.length || !["sync", "serve"].includes(command)) {
	console.error("Usage: bun run sync:prod or bun run dev:prod");
	process.exitCode = 1;
} else {
	process.once("SIGINT", () => shutdown.abort(new Error("Interrupted.")));
	process.once("SIGTERM", () => shutdown.abort(new Error("Terminated.")));
	try {
		if (command === "sync") await syncSnapshot();
		else await serveSnapshot();
	} catch (error) {
		console.error(error.message);
		process.exitCode = 1;
	}
}
