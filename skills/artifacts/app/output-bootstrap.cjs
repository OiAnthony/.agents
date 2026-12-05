Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let node_fs = require("node:fs");
let node_os = require("node:os");
let node_path = require("node:path");
let node_util = require("node:util");
node_fs = __toESM(node_fs, 1);
node_os = __toESM(node_os, 1);
node_path = __toESM(node_path, 1);
// ../shared/src/types.ts
const ARTIFACT_TYPES = [
	"artboard",
	"document",
	"html",
	"whiteboard",
	"verify",
	"slides",
	"report",
	"storyboard"
];
// src/core/server/cloud/credentials.ts
function credentialsFile(env, platform, home) {
	if (platform === "win32" && env.APPDATA) return node_path.default.join(env.APPDATA, "ryugi", "credentials.json");
	return node_path.default.join(env.XDG_CONFIG_HOME || node_path.default.join(home, ".config"), "ryugi", "credentials.json");
}
// src/core/server/cloud/settings.ts
const settingsFileFor = (credentialsFile) => node_path.default.join(node_path.default.dirname(credentialsFile), "config.json");
// src/core/server/store.ts
const STORE_DIR = ".artideck";
const LEGACY_STORE_DIR = ".ryugi";
const storeOf = (project) => node_path.default.join(project, STORE_DIR);
const legacyStoreOf = (project) => node_path.default.join(project, LEGACY_STORE_DIR);
const isDir = (file) => {
	try {
		return node_fs.default.statSync(file).isDirectory();
	} catch {
		return false;
	}
};
const readableStoreOf = (base) => !isDir(storeOf(base)) && isDir(legacyStoreOf(base)) ? legacyStoreOf(base) : storeOf(base);
const readableRootOf = (project) => node_path.default.join(readableStoreOf(project), "artifacts");
const hasStore = (dir) => isDir(node_path.default.join(storeOf(dir), "artifacts")) || isDir(node_path.default.join(legacyStoreOf(dir), "artifacts"));
// src/core/cli/kit/paths.ts
var CliError = class extends Error {
	fields;
	code;
	constructor(message, fields = {}, code = 1) {
		super(message);
		this.fields = fields;
		this.code = code;
	}
};
function projectRoot(dir) {
	let home = "";
	try {
		home = node_fs.default.realpathSync(node_os.default.homedir());
	} catch {}
	const chain = [];
	for (let current = dir;; current = node_path.default.dirname(current)) {
		chain.push(current);
		if (node_fs.default.existsSync(node_path.default.join(current, ".git")) && (current !== home || dir === home)) break;
		if (node_path.default.dirname(current) === current) return dir;
	}
	return chain.find((candidate) => hasStore(candidate)) ?? chain.at(-1);
}
const realProject = (dir) => process.platform === "win32" ? node_fs.default.realpathSync.native(dir) : node_fs.default.realpathSync(dir);
function projectPaths(dir) {
	let project;
	try {
		project = realProject(node_path.default.resolve(dir));
		if (!node_fs.default.statSync(project).isDirectory()) throw new Error("Not a directory");
	} catch {
		throw new CliError(`Project directory not found: ${dir}`);
	}
	project = projectRoot(project);
	const root = readableRootOf(project);
	const state = node_path.default.join(root, ".state");
	return {
		project,
		root,
		state,
		pid: node_path.default.join(state, "server.pid"),
		log: node_path.default.join(state, "server.log"),
		serverId: node_path.default.join(state, "server-instance-id"),
		info: node_path.default.join(state, "server-info"),
		version: node_path.default.join(state, "server-version"),
		owners: node_path.default.join(state, "owners"),
		stopped: node_path.default.join(state, "server-stopped"),
		lock: node_path.default.join(state, "start.lock")
	};
}
new RegExp(`^(${ARTIFACT_TYPES.join("|")})/[a-z0-9][a-z0-9-]*$`);
`${ARTIFACT_TYPES.slice(0, -1).join(", ")}${ARTIFACT_TYPES.at(-1)}`;
// src/core/cli/output/normalize.ts
var OutputError = class extends Error {
	error;
	kind;
	raw;
	constructor(error, kind = "failed", raw) {
		super(error.message);
		this.error = error;
		this.kind = kind;
		this.raw = raw;
	}
};
function completionState(completion, warning = false) {
	switch (completion.kind) {
		case "succeeded": return {
			outcome: warning ? "attention" : "success",
			code: 0
		};
		case "validation_failed": return {
			outcome: "attention",
			code: 3
		};
		case "pending": return {
			outcome: "pending",
			code: 4
		};
		case "action_required": return {
			outcome: "attention",
			code: 2
		};
		case "partial": return {
			outcome: "partial",
			code: 5
		};
		case "failed": return {
			outcome: "error",
			code: 1
		};
		case "interrupted": return {
			outcome: "error",
			code: completion.signal === "SIGINT" ? 130 : 143
		};
	}
}
function project(value, keys, path, omitted) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return value;
	return Object.fromEntries(Object.entries(value).filter(([key]) => {
		if (keys.includes(key)) return true;
		omitted.push({
			path: `${path}.${key}`,
			reason: "fields"
		});
		return false;
	}));
}
function normalize(command, result, options, policy) {
	const omitted = [...result.coverage.omitted ?? []];
	let data = result.data;
	if (options.fields) {
		const keys = [.../* @__PURE__ */ new Set([...options.fields, ...policy.requiredFields ?? []])];
		if (policy.collection && data && typeof data === "object") {
			const record = data;
			const rows = record[policy.collection];
			data = {
				...record,
				[policy.collection]: Array.isArray(rows) ? rows.map((row, i) => project(row, keys, `data.${policy.collection}.${i}`, omitted)) : rows
			};
		} else data = project(data, keys, "data", omitted);
	}
	return {
		schema: "ryugi.cli/v1",
		command,
		outcome: completionState(result.completion, result.warnings.length > 0).outcome,
		data,
		...result.coverage.page ? { page: result.coverage.page } : {},
		...omitted.length ? { omitted } : {},
		...result.effects.length ? { effects: result.effects } : {},
		...result.warnings.length ? { warnings: result.warnings } : {},
		...result.actions.length ? { next: result.actions } : {},
		...result.completion.kind === "failed" ? { error: result.completion.error } : result.completion.kind === "interrupted" ? { error: {
			code: "E_INTERRUPTED",
			message: `Command interrupted by ${result.completion.signal}.`,
			details: { signal: result.completion.signal }
		} } : {}
	};
}
// src/core/cli/output/planning.ts
function scanOptions(argv, optionSpecs) {
	const values = {};
	for (let i = 0; i < argv.length; i++) {
		const token = argv[i];
		if (token === "--") break;
		if (!token.startsWith("--")) continue;
		const equal = token.indexOf("=");
		const name = token.slice(2, equal < 0 ? void 0 : equal);
		const type = name === "source" ? "boolean" : optionSpecs[name]?.type;
		if (type === "string") values[name] = equal < 0 ? argv[++i] ?? "" : token.slice(equal + 1);
		else if (type === "boolean") values[name] = true;
	}
	return values;
}
function selectOutput(argv, optionSpecs, env = process.env) {
	const values = scanOptions(argv, optionSpecs);
	const explicit = [
		"format",
		"json",
		"quiet",
		"source"
	].filter((key) => values[key] !== void 0);
	const configured = env.RYUGI_ARTIFACTS_FORMAT ?? "brief";
	const requested = values.format ?? (values.json ? "json" : values.quiet ? "quiet" : values.source ? "source" : configured);
	const valid = [
		"brief",
		"table",
		"json",
		"jsonl",
		"raw",
		"source",
		"quiet"
	].includes(requested);
	const options = {
		format: valid ? requested : "brief",
		detail: !!values.detail || !!values.source,
		verbose: !!values.verbose
	};
	let error;
	if (explicit.length > 1) error = new OutputError({
		code: "E_OPTION_CONFLICT",
		message: "Choose one of --format, --json, --quiet or --source."
	});
	else if (!valid || !explicit.length && ![
		"brief",
		"json",
		"jsonl"
	].includes(configured)) error = new OutputError({
		code: "E_FORMAT_UNSUPPORTED",
		message: `Unknown output format: ${String(requested)}`
	});
	if (typeof values.fields === "string") {
		options.fields = values.fields.split(",").map((field) => field.trim());
		if (options.fields.some((field) => !field)) error = new OutputError({
			code: "E_ARGUMENT_INVALID",
			message: "--fields requires comma-separated field names."
		});
	}
	return {
		options,
		...error ? { error } : {}
	};
}
// src/core/cli/output/configuration.ts
const PERSISTED_FORMATS = [
	"brief",
	"json",
	"jsonl"
];
function outputFiles(projectDir) {
	return {
		global: settingsFileFor(credentialsFile(process.env, process.platform, node_os.default.homedir())),
		project: node_path.default.join(node_path.default.dirname(projectPaths(projectDir).root), "config.json")
	};
}
function read(file) {
	try {
		const raw = JSON.parse(node_fs.default.readFileSync(file, "utf8"));
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Expected an object");
		return raw;
	} catch (error) {
		if (error.code === "ENOENT") return {};
		throw new OutputError({
			code: "E_CONFIG_INVALID",
			message: `Cannot read ${file}: ${error.message}`
		});
	}
}
function outputValues(projectDir) {
	const files = outputFiles(projectDir);
	const get = (file) => {
		const output = read(file).output;
		if (output?.format !== void 0 && !PERSISTED_FORMATS.includes(output.format)) throw new OutputError({
			code: "E_FORMAT_UNSUPPORTED",
			message: `Unsupported output format in ${file}: ${String(output.format)}`
		});
		return output && PERSISTED_FORMATS.includes(output.format) ? output.format : null;
	};
	const global = get(files.global), project = get(files.project);
	return {
		global,
		project,
		effective: project ?? global ?? "brief",
		source: project ? "project" : global ? "global" : "default"
	};
}
function configuredEnvironment(argv, specs, env = process.env) {
	if (env.RYUGI_ARTIFACTS_FORMAT !== void 0) return env;
	const values = scanOptions(argv, specs);
	if ([
		"format",
		"json",
		"quiet",
		"source"
	].some((key) => values[key] !== void 0)) return env;
	let project = typeof values["project-dir"] === "string" ? values["project-dir"] : process.cwd();
	if (!values["project-dir"] && argv[0] && !argv[0].startsWith("-")) try {
		if (node_fs.default.statSync(argv[0]).isDirectory()) project = argv[0];
	} catch {}
	const config = outputValues(project);
	return {
		...env,
		RYUGI_ARTIFACTS_FORMAT: config.effective
	};
}
// src/core/cli/output/protocol.ts
function result(data, completion = { kind: "succeeded" }, extra = {}) {
	return {
		data,
		completion,
		coverage: {},
		effects: [],
		warnings: [],
		actions: [],
		...extra
	};
}
// src/core/cli/output/text.ts
const graphemes = new Intl.Segmenter(void 0, { granularity: "grapheme" });
const cleanText = (text) => (0, node_util.stripVTControlCharacters)(text).replaceAll(/[\p{Cc}]/gu, (char) => char === "\n" || char === "	" ? char : " ");
const inlineText = (text) => cleanText(text).replaceAll(/[\n\t]/g, " ");
/** Terminal columns, rather than UTF-16 code units (including joined emoji). */
function displayWidth(text) {
	let width = 0;
	for (const { segment } of graphemes.segment(inlineText(text))) {
		if (/^[\p{Mark}\p{Cf}]+$/u.test(segment)) continue;
		if (/[\p{Emoji_Presentation}\uFE0F\u20E3]/u.test(segment)) {
			width += 2;
			continue;
		}
		const cp = segment.codePointAt(0);
		width += cp >= 4352 && (cp <= 4447 || cp === 9001 || cp === 9002 || cp >= 11904 && cp <= 42191 && cp !== 12351 || cp >= 44032 && cp <= 55203 || cp >= 63744 && cp <= 64255 || cp >= 65040 && cp <= 65049 || cp >= 65072 && cp <= 65135 || cp >= 65281 && cp <= 65376 || cp >= 65504 && cp <= 65510 || cp >= 131072 && cp <= 262141) ? 2 : 1;
	}
	return width;
}
const outputWidth = () => Math.max(20, Math.min(process.stdout.columns || 80, 120));
const padColumns = (text, width) => text + " ".repeat(Math.max(0, width - displayWidth(text)));
// src/core/cli/output/time.ts
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)$/;
const two = (n) => String(n).padStart(2, "0");
const isIsoTime = (value) => typeof value === "string" && ISO.test(value) && !Number.isNaN(Date.parse(value));
function formatTime(iso, now = /* @__PURE__ */ new Date()) {
	const at = new Date(iso);
	if (Number.isNaN(at.getTime())) return iso;
	const clock = `${two(at.getHours())}:${two(at.getMinutes())}`;
	if (at.getFullYear() !== now.getFullYear()) return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
	if (at.getMonth() === now.getMonth() && at.getDate() === now.getDate()) return clock;
	return `${two(at.getMonth() + 1)}-${two(at.getDate())} ${clock}`;
}
// src/core/cli/output/view.ts
function recoveryActions(error, subject) {
	const details = error.details;
	if (!details || typeof details !== "object" || Array.isArray(details)) return [];
	return Object.entries(details).flatMap(([key, url]) => typeof url === "string" && /^https?:\/\/\S+$/i.test(url) ? [{
		kind: "url",
		label: subject ? `${subject} ${key}` : key,
		url
	}] : []);
}
// src/core/cli/output/render.ts
const clean = inlineText;
function flatten(value, nested = false) {
	if (value === null || value === void 0) return "";
	if (Array.isArray(value)) return value.map((item) => flatten(item, true)).join(", ");
	if (typeof value === "object") {
		const text = Object.entries(value).filter(([, item]) => !absent(item)).map(([key, item]) => `${key} ${flatten(item, true)}`).join(nested ? ", " : " · ");
		return nested ? `(${text})` : text;
	}
	return isIsoTime(value) ? formatTime(value) : String(value);
}
const scalar = (value, path, loose) => {
	if (value !== null && typeof value === "object") {
		if (!loose) throw new Error(`Brief cannot print the object at ${path}; flatten it in the view.`);
		return flatten(value);
	}
	return flatten(value);
};
const absent = (value, fallback, meaningfulFalse = false) => value === void 0 || value === null || value === "" || value === false && !meaningfulFalse || fallback !== void 0 && value === fallback;
const EXIT_WORDS = {
	1: "failed",
	2: "needs action",
	3: "issues",
	4: "incomplete",
	5: "partial",
	130: "interrupted",
	143: "interrupted"
};
const statusWord = (status, code) => {
	const word = clean(status).replaceAll("_", " ").toLowerCase();
	if (code && (!word || [
		"published",
		"complete",
		"clean",
		"ok",
		"ready",
		"saved",
		"installed",
		"done"
	].includes(word))) return EXIT_WORDS[code] ?? "failed";
	return word;
};
const commandName = (id) => {
	const words = id.replaceAll(/[._]/g, " ").trim();
	return words ? words[0].toUpperCase() + words.slice(1) : "Command";
};
function pageText(page) {
	const offset = page.offset ?? 0;
	if (!page.hasMore && offset === 0) return null;
	const of = page.total === null ? "" : ` of ${page.total}`;
	const cursor = "";
	if (page.offset === void 0) return `${page.returned}${of} shown${page.total === null && page.hasMore ? " · more available" : ""}${cursor}`;
	return `${page.returned ? `${offset + 1}–${offset + page.returned}` : "none"}${of}${cursor}`;
}
const quote = (value) => /^[\w./:@=+-]+$/.test(value) ? value : `'${value.replaceAll("'", "'\\''")}'`;
function actionText(action) {
	return action.kind === "command" ? action.argv.map(quote).join(" ") : action.url;
}
const effectIdentity = (effect, index) => JSON.stringify([index, effect]);
const lastSegment = (path) => path.split(".").filter(Boolean).at(-1) ?? path;
function renderText(view, wire, options, collection, requiredFields = [], code = 0, covered = /* @__PURE__ */ new Set()) {
	const lines = [[
		clean(view.heading),
		view.subject && clean(view.subject),
		statusWord(view.status, code),
		view.compact && view.summary && clean(view.summary)
	].filter(Boolean).join(" · ")];
	if (!view.compact && view.summary) lines.push(clean(view.summary));
	const links = /* @__PURE__ */ new Set();
	const printedPages = /* @__PURE__ */ new Set();
	const metadataKeys = /* @__PURE__ */ new Set([
		"snapshot",
		"receipt",
		"delivery",
		"cursor"
	]);
	const append = (text, indent = 0, continuation = indent) => {
		cleanText(text).split("\n").forEach((part, i) => lines.push(" ".repeat(i ? continuation : indent) + part));
	};
	const trackLink = (input) => {
		if (typeof input === "string" && /^https?:\/\/\S+$/.test(input)) links.add(input);
	};
	const cover = (claims, printed = /* @__PURE__ */ new Set()) => {
		for (const claim of claims ?? []) {
			const effect = wire.effects?.[claim.index];
			if (effect && (!claim.fields || claim.fields.every((key) => printed.has(key)))) covered.add(effectIdentity(effect, claim.index));
		}
	};
	cover(view.effects);
	const omissions = [...wire.omitted ?? []];
	const selected = (key, required = false) => required || requiredFields.includes(key) || !options.fields || options.fields.includes(key);
	const value = (input, path, loose = false) => cleanText(scalar(input, path, loose));
	const cell = (label, key, input, path, positional, fallback, loose = false, meaningfulFalse = false) => {
		if (absent(input, fallback, meaningfulFalse)) return null;
		const name = clean(label ?? key);
		if (input === true) return name;
		const text = input === false ? "no" : value(input, path, loose);
		return positional ? text : `${name}: ${text}`;
	};
	const facts = (items, loose = false) => {
		for (const item of items) {
			if (!collection && !selected(item.binding.key, item.required) && !metadataKeys.has(item.binding.key)) continue;
			if (["project", "artifact"].includes(item.binding.key) && item.binding.value === view.subject) continue;
			if (absent(item.binding.value, void 0, item.required || item.showFalse || options.fields?.includes(item.binding.key))) continue;
			const text = item.binding.value === true ? "yes" : item.binding.value === false ? "no" : value(item.binding.value, `data.${item.binding.key}`, loose);
			append(`${clean(item.label)}: ${text}`, 0, 2);
			trackLink(item.binding.value);
		}
	};
	const metadata = (items, path) => items.map((item) => cell(item.label, item.binding.key, item.binding.value, `${path}.${item.binding.key}`, item.positional)).filter((text) => text !== null).join(" · ");
	const title = (text, summary) => {
		if (text) {
			if (lines.at(-1) !== "") lines.push("");
			lines.push(summary ? `${clean(text)} · ${clean(summary)}` : clean(text));
		}
	};
	const pageLine = (page, scope, supplied = []) => {
		if (!page) return;
		const key = JSON.stringify([scope, page]);
		if (printedPages.has(key)) return;
		printedPages.add(key);
		if (page.snapshot && !supplied.some((item) => item.binding.key === "snapshot" && item.binding.value === page.snapshot)) lines.push(`Snapshot: ${clean(page.snapshot)}`);
		const text = pageText(page);
		if (text) lines.push(text);
		if (page.hasMore && page.nextCursor) lines.push(`Cursor: ${clean(page.nextCursor)}`);
	};
	facts(view.facts);
	const sectionVisible = (section) => section.kind === "fields" || !!collection || selected(section.key) || section.kind === "records" && !!options.fields?.some((key) => section.columns.some((column) => column.key === key));
	const errorActions = wire.error ? recoveryActions(wire.error) : [];
	if (wire.error) {
		const summary = view.errorSummary;
		const message = summary && view.sections.some((section) => section.kind !== "fields" && section.key === summary.section && sectionVisible(section)) ? summary.text : wire.error.message;
		append(`${clean(wire.error.code)}: ${message}`, 0, 2);
		if (wire.error.httpStatus !== void 0 && wire.error.httpStatus >= 500) lines.push(`HTTP: ${wire.error.httpStatus}`);
		const details = wire.error.details;
		if (details && typeof details === "object" && !Array.isArray(details)) {
			for (const [key, detail] of Object.entries(details)) if (!errorActions.some((action) => action.label === key)) facts([{
				label: key,
				binding: {
					key,
					value: detail
				},
				required: true
			}], true);
		} else if (details !== void 0) facts([{
			label: "Details",
			binding: {
				key: "details",
				value: details
			},
			required: true
		}], true);
	}
	if (!collection && options.fields && wire.data && typeof wire.data === "object") {
		const bound = /* @__PURE__ */ new Set([...view.facts.map((item) => item.binding.key), ...view.sections.flatMap((section) => section.kind === "fields" ? section.facts.map((item) => item.binding.key) : [section.key])]);
		const data = wire.data;
		facts([.../* @__PURE__ */ new Set([...options.fields, ...requiredFields])].filter((key) => !bound.has(key) && Object.hasOwn(data, key)).map((key) => ({
			label: key,
			binding: {
				key,
				value: data[key]
			}
		})), true);
	}
	for (const section of view.sections) {
		if (section.kind === "fields") {
			facts(section.facts);
			continue;
		}
		const fieldRecord = section.kind === "records" && options.fields?.some((key) => section.columns.some((column) => column.key === key));
		if (!sectionVisible(section)) continue;
		const named = "title" in section && section.title ? section.title : void 0;
		if (section.kind === "records") {
			title(named ?? (section.page ? section.key : void 0), section.summary === view.summary ? void 0 : section.summary);
			facts(section.metadata ?? []);
			const declared = new Set(section.columns.map((column) => column.key));
			const extra = section.key === collection ? [.../* @__PURE__ */ new Set([...options.fields ?? [], ...options.fields ? requiredFields : []])].filter((key) => !declared.has(key)).map((key) => ({
				key,
				label: key
			})) : [];
			const loose = new Set(extra.map((column) => column.key));
			const columns = [...section.columns, ...extra].filter((column) => !fieldRecord && section.key !== collection || selected(column.key, column.required));
			const cells = section.rows.map((row, i) => columns.map((column) => absent(row[column.key], column.default, column.required || column.showFalse || options.fields?.includes(column.key)) ? "" : row[column.key] === false ? "no" : value(row[column.key], `data.${section.key}.${i}.${column.key}`, loose.has(column.key))));
			const labels = columns.map((column) => column.label ?? column.key);
			const widths = labels.map((label, i) => Math.max(displayWidth(label), ...cells.map((row) => displayWidth(row[i] ?? ""))));
			const tableFits = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, columns.length - 1) * 2 <= outputWidth() && cells.every((row) => row.every((text) => !text.includes("\n") && !text.includes("	")));
			if (options.format === "table" && tableFits && section.rows.length) lines.push(...[labels, ...cells].map((row) => row.map((text, i) => padColumns(text, widths[i])).join("  ").trimEnd()));
			else for (const [i, row] of section.rows.entries()) {
				const primary = [];
				const details = [];
				for (const column of columns) {
					const text = cell(column.label, column.key, row[column.key], `data.${section.key}.${i}.${column.key}`, column.positional, column.default, loose.has(column.key), column.required || column.showFalse || options.fields?.includes(column.key));
					if (text === null) continue;
					trackLink(row[column.key]);
					if (column.detail || text.includes("\n") || primary.length && displayWidth(primary.join(" · ") + " · " + text) > outputWidth() - 2) details.push(text);
					else primary.push(text);
				}
				if (primary.length) append(primary.join(" · "), 2);
				for (const detail of details) append(detail, primary.length ? 4 : 2, primary.length ? 6 : 4);
			}
			section.rows.forEach((row, index) => {
				const printed = new Set(columns.filter((column) => !absent(row[column.key], column.default, column.required || column.showFalse || options.fields?.includes(column.key))).map((column) => column.key));
				if (printed.size) cover(section.effects?.(row, index), printed);
			});
			pageLine(section.page, section.key, section.metadata);
		} else if (section.kind === "messages") {
			title(named, section.summary === view.summary ? void 0 : section.summary);
			facts(section.metadata ?? []);
			for (const [g, group] of section.groups.entries()) {
				lines.push(`  ${metadata(group.facts.filter((item) => !item.detail), `data.${section.key}.${g}`)}`);
				for (const item of group.facts.filter((item) => item.detail)) {
					const text = cell(item.label, item.binding.key, item.binding.value, `data.${section.key}.${g}`, item.positional);
					if (text) append(text, 4, 6);
				}
				for (const [m, message] of group.messages.entries()) {
					lines.push(`    ${metadata(message.facts, `data.${section.key}.${g}.messages.${m}`)}`);
					lines.push(...message.text.split("\n").map((line) => `      ${cleanText(line)}`));
				}
			}
			pageLine(section.page, section.key, section.metadata);
		} else if (section.kind === "diagnostics") {
			const limit = options.detail ? section.items.length : section.preview ?? 3;
			for (const item of section.items.slice(0, limit)) lines.push(`  ${item.location ? `${clean(item.location)}  ` : ""}${item.severity === "error" ? "Error " : ""}${clean(item.code)}: ${value(item.message, `data.${section.key}`)}`);
			if (limit < section.items.length) omissions.push({
				path: `data.${section.key}`,
				reason: "preview",
				count: section.items.length - limit
			});
		} else {
			title(named, section.summary === view.summary ? void 0 : section.summary);
			lines.push(...section.text.trimEnd().split("\n").map((line) => `  ${cleanText(line)}`));
		}
	}
	if (wire.page) pageLine(wire.page, collection ?? "root", view.facts);
	const effectGroups = /* @__PURE__ */ new Map();
	(wire.effects ?? []).forEach((effect, index) => {
		if (effect.state === "none" || covered.has(effectIdentity(effect, index)) || !code && effect.state === "confirmed") return;
		const name = effect.state === "unknown" ? "Unconfirmed" : effect.state === "failed" ? "Failed operations" : effect.state === "not_attempted" ? "Not attempted" : code === 130 || code === 143 ? "Completed before interruption" : code === 1 || code === 5 ? "Completed before failure" : "Completed operations";
		effectGroups.set(name, [...effectGroups.get(name) ?? [], {
			effect,
			index
		}]);
	});
	for (const [name, items] of effectGroups) {
		title(name, void 0);
		for (const { effect, index } of items) {
			append(`${clean(effect.operation)} ${clean(effect.target)}`, 2);
			if (effect.details !== void 0) {
				const detail = effect.details;
				append(detail?.message ? `${detail.code ? `${clean(detail.code)}: ` : ""}${detail.message}` : flatten(effect.details), 4, 6);
			}
			covered.add(effectIdentity(effect, index));
		}
	}
	for (const warning of wire.warnings ?? []) append(`${warning.severity === "error" ? "Error" : "Warning"}: ${warning.message}`);
	const given = view.actions ?? wire.next ?? [];
	const actions = [...given, ...errorActions.filter((action) => !given.some((other) => actionText(other) === actionText(action)))];
	for (const omission of omissions) if (omission.count !== void 0) lines.push(`${omission.count} more ${lastSegment(omission.path)}`);
	else if (omission.reason !== "fields") lines.push(`Preview: ${lastSegment(omission.path)}`);
	for (const action of actions) if (action.kind === "url" && !links.has(action.url)) {
		lines.push(`${clean(action.label ?? "Link")}: ${clean(action.url)}`);
		links.add(action.url);
	}
	return `${lines.join("\n")}\n`;
}
function renderFailure(wire, options, code = 1, covered = /* @__PURE__ */ new Set()) {
	return renderText({
		heading: commandName(wire.command),
		status: "",
		facts: [],
		sections: []
	}, wire, {
		...options,
		fields: void 0
	}, void 0, [], code, covered);
}
// src/core/cli/output/bootstrap/index.ts
function resolveSelection(argv) {
	return selectOutput(argv, {
		"format": { "type": "string" },
		"json": { "type": "boolean" },
		"detail": { "type": "boolean" },
		"fields": { "type": "string" },
		"quiet": { "type": "boolean" },
		"verbose": { "type": "boolean" },
		"project-dir": { "type": "string" },
		"artifact": { "type": "string" },
		"host": { "type": "string" },
		"url-host": { "type": "string" },
		"port": { "type": "string" },
		"open": { "type": "boolean" },
		"no-open": { "type": "boolean" },
		"foreground": { "type": "boolean" },
		"background": { "type": "boolean" },
		"purpose": { "type": "string" },
		"discipline": { "type": "string" },
		"mockup": { "type": "boolean" },
		"topic": { "type": "string" },
		"base": { "type": "string" },
		"input": { "type": "string" },
		"page": { "type": "string" },
		"visibility": { "type": "string" },
		"type": { "type": "string" },
		"project": { "type": "boolean" },
		"module": { "type": "string" },
		"limit": { "type": "string" },
		"cursor": { "type": "string" },
		"public": { "type": "boolean" },
		"private": { "type": "boolean" },
		"key": { "type": "boolean" },
		"expires": { "type": "string" },
		"new-key": { "type": "boolean" },
		"revoke-key": { "type": "boolean" },
		"profile": { "type": "boolean" },
		"no-profile": { "type": "boolean" },
		"unpublish": { "type": "boolean" },
		"list": { "type": "boolean" },
		"delete": { "type": "string" },
		"space": { "type": "string" },
		"move-to": { "type": "string" },
		"no-refs": { "type": "boolean" },
		"login": { "type": "boolean" },
		"with-token": { "type": "boolean" },
		"from": { "type": "string" },
		"logout": { "type": "boolean" },
		"as": { "type": "string" },
		"dry-run": { "type": "boolean" },
		"force": { "type": "boolean" },
		"only": { "type": "string" },
		"line": { "type": "string" },
		"wait": { "type": "boolean" },
		"file": { "type": "string" },
		"map": { "type": "string" },
		"master": { "type": "string" },
		"id": { "type": "string" },
		"url": { "type": "string" },
		"all": { "type": "boolean" },
		"thread": { "type": "string" },
		"text": { "type": "string" },
		"receipt": { "type": "string" },
		"agent": { "type": "string" },
		"set": { "type": "string" },
		"untagged": { "type": "boolean" },
		"track": { "type": "string" },
		"post": { "type": "string" },
		"size": { "type": "string" },
		"settle": { "type": "string" },
		"cut": { "type": "string" },
		"slides": { "type": "string" },
		"group": { "type": "string" },
		"board": { "type": "string" },
		"since": { "type": "string" },
		"add": { "type": "string" },
		"title": { "type": "string" },
		"quote": { "type": "string" },
		"why": { "type": "string" },
		"column": { "type": "string" },
		"thumb": { "type": "string" },
		"name": { "type": "string" },
		"sources": { "type": "string" },
		"sections": { "type": "string" },
		"section": { "type": "string" },
		"snapshot": { "type": "string" },
		"hold": { "type": "boolean" },
		"status": { "type": "string" },
		"waiting-on": { "type": "string" },
		"kind": { "type": "string" },
		"claim": { "type": "string" },
		"gap": { "type": "string" },
		"choice-state": { "type": "string" },
		"block": { "type": "string" },
		"node": { "type": "string" },
		"edge": { "type": "string" },
		"element": { "type": "string" },
		"slide": { "type": "string" },
		"shot": { "type": "string" },
		"at": { "type": "string" },
		"point": { "type": "string" },
		"row": { "type": "string" },
		"x": { "type": "string" },
		"y": { "type": "string" },
		"clear": { "type": "boolean" },
		"ask": { "type": "string" },
		"choice": { "type": "string" },
		"round": { "type": "string" },
		"withdraw": { "type": "boolean" },
		"save": { "type": "string" },
		"frame": { "type": "string" },
		"source": { "type": "boolean" },
		"download": { "type": "boolean" },
		"out": { "type": "string" },
		"no-comments": { "type": "boolean" },
		"output-format": { "type": "string" },
		"auto-publish": { "type": "string" },
		"check": { "type": "boolean" },
		"cli-only": { "type": "boolean" },
		"plugins-only": { "type": "boolean" },
		"install-dir": { "type": "string" },
		"plugin-source": { "type": "string" },
		"pm": { "type": "string" },
		"mode": { "type": "string" },
		"harness": { "type": "string" },
		"yes": { "type": "boolean" },
		"no-cli": { "type": "boolean" },
		"bin-dir": { "type": "string" },
		"binary": { "type": "string" },
		"label": { "type": "string" },
		"plugin": { "type": "string" }
	}, configuredEnvironment(argv, {
		"format": { "type": "string" },
		"json": { "type": "boolean" },
		"detail": { "type": "boolean" },
		"fields": { "type": "string" },
		"quiet": { "type": "boolean" },
		"verbose": { "type": "boolean" },
		"project-dir": { "type": "string" },
		"artifact": { "type": "string" },
		"host": { "type": "string" },
		"url-host": { "type": "string" },
		"port": { "type": "string" },
		"open": { "type": "boolean" },
		"no-open": { "type": "boolean" },
		"foreground": { "type": "boolean" },
		"background": { "type": "boolean" },
		"purpose": { "type": "string" },
		"discipline": { "type": "string" },
		"mockup": { "type": "boolean" },
		"topic": { "type": "string" },
		"base": { "type": "string" },
		"input": { "type": "string" },
		"page": { "type": "string" },
		"visibility": { "type": "string" },
		"type": { "type": "string" },
		"project": { "type": "boolean" },
		"module": { "type": "string" },
		"limit": { "type": "string" },
		"cursor": { "type": "string" },
		"public": { "type": "boolean" },
		"private": { "type": "boolean" },
		"key": { "type": "boolean" },
		"expires": { "type": "string" },
		"new-key": { "type": "boolean" },
		"revoke-key": { "type": "boolean" },
		"profile": { "type": "boolean" },
		"no-profile": { "type": "boolean" },
		"unpublish": { "type": "boolean" },
		"list": { "type": "boolean" },
		"delete": { "type": "string" },
		"space": { "type": "string" },
		"move-to": { "type": "string" },
		"no-refs": { "type": "boolean" },
		"login": { "type": "boolean" },
		"with-token": { "type": "boolean" },
		"from": { "type": "string" },
		"logout": { "type": "boolean" },
		"as": { "type": "string" },
		"dry-run": { "type": "boolean" },
		"force": { "type": "boolean" },
		"only": { "type": "string" },
		"line": { "type": "string" },
		"wait": { "type": "boolean" },
		"file": { "type": "string" },
		"map": { "type": "string" },
		"master": { "type": "string" },
		"id": { "type": "string" },
		"url": { "type": "string" },
		"all": { "type": "boolean" },
		"thread": { "type": "string" },
		"text": { "type": "string" },
		"receipt": { "type": "string" },
		"agent": { "type": "string" },
		"set": { "type": "string" },
		"untagged": { "type": "boolean" },
		"track": { "type": "string" },
		"post": { "type": "string" },
		"size": { "type": "string" },
		"settle": { "type": "string" },
		"cut": { "type": "string" },
		"slides": { "type": "string" },
		"group": { "type": "string" },
		"board": { "type": "string" },
		"since": { "type": "string" },
		"add": { "type": "string" },
		"title": { "type": "string" },
		"quote": { "type": "string" },
		"why": { "type": "string" },
		"column": { "type": "string" },
		"thumb": { "type": "string" },
		"name": { "type": "string" },
		"sources": { "type": "string" },
		"sections": { "type": "string" },
		"section": { "type": "string" },
		"snapshot": { "type": "string" },
		"hold": { "type": "boolean" },
		"status": { "type": "string" },
		"waiting-on": { "type": "string" },
		"kind": { "type": "string" },
		"claim": { "type": "string" },
		"gap": { "type": "string" },
		"choice-state": { "type": "string" },
		"block": { "type": "string" },
		"node": { "type": "string" },
		"edge": { "type": "string" },
		"element": { "type": "string" },
		"slide": { "type": "string" },
		"shot": { "type": "string" },
		"at": { "type": "string" },
		"point": { "type": "string" },
		"row": { "type": "string" },
		"x": { "type": "string" },
		"y": { "type": "string" },
		"clear": { "type": "boolean" },
		"ask": { "type": "string" },
		"choice": { "type": "string" },
		"round": { "type": "string" },
		"withdraw": { "type": "boolean" },
		"save": { "type": "string" },
		"frame": { "type": "string" },
		"source": { "type": "boolean" },
		"download": { "type": "boolean" },
		"out": { "type": "string" },
		"no-comments": { "type": "boolean" },
		"output-format": { "type": "string" },
		"auto-publish": { "type": "string" },
		"check": { "type": "boolean" },
		"cli-only": { "type": "boolean" },
		"plugins-only": { "type": "boolean" },
		"install-dir": { "type": "string" },
		"plugin-source": { "type": "string" },
		"pm": { "type": "string" },
		"mode": { "type": "string" },
		"harness": { "type": "string" },
		"yes": { "type": "boolean" },
		"no-cli": { "type": "boolean" },
		"bin-dir": { "type": "string" },
		"binary": { "type": "string" },
		"label": { "type": "string" },
		"plugin": { "type": "string" }
	}));
}
function reportFailure(argv, error, selection) {
	let selected;
	try {
		selected = selection ?? resolveSelection(argv);
	} catch {
		selected = selectOutput(argv, {
			"format": { "type": "string" },
			"json": { "type": "boolean" },
			"detail": { "type": "boolean" },
			"fields": { "type": "string" },
			"quiet": { "type": "boolean" },
			"verbose": { "type": "boolean" },
			"project-dir": { "type": "string" },
			"artifact": { "type": "string" },
			"host": { "type": "string" },
			"url-host": { "type": "string" },
			"port": { "type": "string" },
			"open": { "type": "boolean" },
			"no-open": { "type": "boolean" },
			"foreground": { "type": "boolean" },
			"background": { "type": "boolean" },
			"purpose": { "type": "string" },
			"discipline": { "type": "string" },
			"mockup": { "type": "boolean" },
			"topic": { "type": "string" },
			"base": { "type": "string" },
			"input": { "type": "string" },
			"page": { "type": "string" },
			"visibility": { "type": "string" },
			"type": { "type": "string" },
			"project": { "type": "boolean" },
			"module": { "type": "string" },
			"limit": { "type": "string" },
			"cursor": { "type": "string" },
			"public": { "type": "boolean" },
			"private": { "type": "boolean" },
			"key": { "type": "boolean" },
			"expires": { "type": "string" },
			"new-key": { "type": "boolean" },
			"revoke-key": { "type": "boolean" },
			"profile": { "type": "boolean" },
			"no-profile": { "type": "boolean" },
			"unpublish": { "type": "boolean" },
			"list": { "type": "boolean" },
			"delete": { "type": "string" },
			"space": { "type": "string" },
			"move-to": { "type": "string" },
			"no-refs": { "type": "boolean" },
			"login": { "type": "boolean" },
			"with-token": { "type": "boolean" },
			"from": { "type": "string" },
			"logout": { "type": "boolean" },
			"as": { "type": "string" },
			"dry-run": { "type": "boolean" },
			"force": { "type": "boolean" },
			"only": { "type": "string" },
			"line": { "type": "string" },
			"wait": { "type": "boolean" },
			"file": { "type": "string" },
			"map": { "type": "string" },
			"master": { "type": "string" },
			"id": { "type": "string" },
			"url": { "type": "string" },
			"all": { "type": "boolean" },
			"thread": { "type": "string" },
			"text": { "type": "string" },
			"receipt": { "type": "string" },
			"agent": { "type": "string" },
			"set": { "type": "string" },
			"untagged": { "type": "boolean" },
			"track": { "type": "string" },
			"post": { "type": "string" },
			"size": { "type": "string" },
			"settle": { "type": "string" },
			"cut": { "type": "string" },
			"slides": { "type": "string" },
			"group": { "type": "string" },
			"board": { "type": "string" },
			"since": { "type": "string" },
			"add": { "type": "string" },
			"title": { "type": "string" },
			"quote": { "type": "string" },
			"why": { "type": "string" },
			"column": { "type": "string" },
			"thumb": { "type": "string" },
			"name": { "type": "string" },
			"sources": { "type": "string" },
			"sections": { "type": "string" },
			"section": { "type": "string" },
			"snapshot": { "type": "string" },
			"hold": { "type": "boolean" },
			"status": { "type": "string" },
			"waiting-on": { "type": "string" },
			"kind": { "type": "string" },
			"claim": { "type": "string" },
			"gap": { "type": "string" },
			"choice-state": { "type": "string" },
			"block": { "type": "string" },
			"node": { "type": "string" },
			"edge": { "type": "string" },
			"element": { "type": "string" },
			"slide": { "type": "string" },
			"shot": { "type": "string" },
			"at": { "type": "string" },
			"point": { "type": "string" },
			"row": { "type": "string" },
			"x": { "type": "string" },
			"y": { "type": "string" },
			"clear": { "type": "boolean" },
			"ask": { "type": "string" },
			"choice": { "type": "string" },
			"round": { "type": "string" },
			"withdraw": { "type": "boolean" },
			"save": { "type": "string" },
			"frame": { "type": "string" },
			"source": { "type": "boolean" },
			"download": { "type": "boolean" },
			"out": { "type": "string" },
			"no-comments": { "type": "boolean" },
			"output-format": { "type": "string" },
			"auto-publish": { "type": "string" },
			"check": { "type": "boolean" },
			"cli-only": { "type": "boolean" },
			"plugins-only": { "type": "boolean" },
			"install-dir": { "type": "string" },
			"plugin-source": { "type": "string" },
			"pm": { "type": "string" },
			"mode": { "type": "string" },
			"harness": { "type": "string" },
			"yes": { "type": "boolean" },
			"no-cli": { "type": "boolean" },
			"bin-dir": { "type": "string" },
			"binary": { "type": "string" },
			"label": { "type": "string" },
			"plugin": { "type": "string" }
		});
	}
	const message = error instanceof Error ? error.message : String(error);
	const detail = selected.error?.error ?? (error instanceof OutputError ? error.error : {
		code: "E_BOOTSTRAP_FAILED",
		message
	});
	const failure = result(null, {
		kind: "failed",
		error: detail
	});
	const wire = {
		...normalize(argv[0] && !argv[0].startsWith("-") ? argv[0] : "browse", failure, { format: selected.options.format }, { formats: [selected.options.format] }),
		error: detail
	};
	if (selected.options.format === "json") process.stdout.write(`${JSON.stringify(wire)}\n`);
	else if (selected.options.format === "jsonl") process.stdout.write(`${JSON.stringify({
		...wire,
		seq: 0,
		kind: "result"
	})}\n`);
	else process.stderr.write(renderFailure(wire, selected.options));
	process.exitCode = 1;
}
exports.reportFailure = reportFailure;
exports.resolveSelection = resolveSelection;
