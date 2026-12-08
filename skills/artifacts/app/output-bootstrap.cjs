Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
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
const CROP_PATH = /^marks\/[\w-]{1,100}-\d{1,2}\.jpg$/;
const MAX_NODE_NAME = 80;
const MAX_ID$1 = 100;
const MAX_PATH$1 = 2e3;
const MAX_MEASURE_LINES = 4;
const DOM_RELATIONS = [
	"gap",
	"inside",
	"overlap",
	"parent",
	"size"
];
const PIXEL_RELATIONS = ["size", "cross"];
const SIDES = [
	"bottom",
	"left",
	"right",
	"top"
];
const isRaw = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isName$1 = (value, max = MAX_ID$1) => typeof value === "string" && value.length > 0 && value.length <= max;
const isFiniteNumber$1 = (value) => typeof value === "number" && Number.isFinite(value);
function readNodeName(value) {
	if (value === void 0) return {};
	return isName$1(value, MAX_NODE_NAME) ? { name: value } : null;
}
function readNode(value) {
	if (!isRaw(value) || !isName$1(value.board) || !isName$1(value.path, MAX_PATH$1)) return null;
	const name = readNodeName(value.name);
	return name && {
		board: value.board,
		path: value.path,
		...name
	};
}
function readText(value) {
	if (value === void 0) return {};
	return isName$1(value, 200) ? { text: value } : null;
}
function readBoard(value) {
	if (value === void 0) return {};
	return isName$1(value) ? { board: value } : null;
}
const NEAR_SIDES = [
	"inside",
	"above",
	"below",
	"left",
	"right"
];
function readNear(value) {
	if (!isRaw(value)) return null;
	const near = {};
	for (const side of NEAR_SIDES) {
		if (value[side] === void 0) continue;
		const node = readNode(value[side]);
		if (!node) return null;
		near[side] = node;
	}
	return near;
}
function readBox(value) {
	const { x, y, w, h } = value;
	if (!isFiniteNumber$1(x) || !isFiniteNumber$1(y) || !isFiniteNumber$1(w) || !isFiniteNumber$1(h)) return null;
	if (w <= 0 || h <= 0) return null;
	const text = readText(value.text);
	const board = readBoard(value.board);
	if (!text || !board) return null;
	const mark = {
		kind: "box",
		...text,
		...board,
		x,
		y,
		w,
		h
	};
	if (value.nodes !== void 0) {
		if (!Array.isArray(value.nodes) || value.nodes.length === 0 || value.nodes.length > 20) return null;
		const nodes = value.nodes.map(readNode);
		if (nodes.some((node) => !node)) return null;
		mark.nodes = nodes;
	}
	if (value.near !== void 0) {
		const near = readNear(value.near);
		if (!near) return null;
		mark.near = near;
	}
	if (isFiniteNumber$1(value.t) && value.t >= 0) mark.t = value.t;
	if (typeof value.crop === "string" && CROP_PATH.test(value.crop)) mark.crop = value.crop;
	return mark;
}
function readEnd(value) {
	if (!isRaw(value) || !isFiniteNumber$1(value.x) || !isFiniteNumber$1(value.y)) return null;
	const board = readBoard(value.board);
	if (!board) return null;
	const end = {
		...board,
		x: value.x,
		y: value.y
	};
	if (value.box !== void 0) {
		if (!Number.isInteger(value.box) || value.box < 0 || value.node !== void 0) return null;
		end.box = value.box;
	}
	if (value.node !== void 0) {
		if (!isRaw(value.node) || !isName$1(value.node.path, MAX_PATH$1)) return null;
		const name = readNodeName(value.node.name);
		if (!name) return null;
		end.node = {
			path: value.node.path,
			...name
		};
	}
	return end;
}
function readArrow(value) {
	const text = readText(value.text);
	const from = readEnd(value.from);
	const to = readEnd(value.to);
	return text && from && to ? {
		kind: "arrow",
		...text,
		from,
		to
	} : null;
}
function readPoint(value) {
	return isRaw(value) && isFiniteNumber$1(value.x) && isFiniteNumber$1(value.y) ? {
		x: value.x,
		y: value.y
	} : null;
}
function readLine(value) {
	if (!isRaw(value)) return null;
	const from = readPoint(value.from);
	const to = readPoint(value.to);
	if (!from || !to || from.x !== to.x && from.y !== to.y) return null;
	if (!isFiniteNumber$1(value.px) || value.px < 0) return null;
	const line = {
		from,
		to,
		px: value.px
	};
	if (value.side === void 0) return line;
	return SIDES.includes(value.side) ? {
		...line,
		side: value.side
	} : null;
}
function readRef(value) {
	if (!isRaw(value) || !isName$1(value.path, MAX_PATH$1)) return null;
	const name = readNodeName(value.name);
	return name && {
		path: value.path,
		...name
	};
}
function readMeasure(value) {
	const { source, relation } = value;
	if (!(source === "dom" ? DOM_RELATIONS : source === "pixel" ? PIXEL_RELATIONS : null)?.includes(relation) || !isName$1(value.board)) return null;
	if (!Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > MAX_MEASURE_LINES) return null;
	const lines = value.lines.map(readLine);
	if (lines.some((line) => !line)) return null;
	const text = readText(value.text);
	if (!text) return null;
	const mark = {
		kind: "measure",
		board: value.board,
		source,
		relation,
		lines,
		...text
	};
	if (value.size !== void 0) {
		const size = isRaw(value.size) ? value.size : {};
		if (!isFiniteNumber$1(size.w) || !isFiniteNumber$1(size.h) || size.w < 0 || size.h < 0) return null;
		mark.size = {
			w: size.w,
			h: size.h
		};
	} else if (relation === "size") return null;
	for (const end of ["from", "to"]) {
		if (value[end] === void 0) continue;
		const ref = source === "dom" ? readRef(value[end]) : null;
		if (!ref) return null;
		mark[end] = ref;
	}
	if (value.tolerance !== void 0) {
		const { tolerance } = value;
		if (source !== "pixel" || !Number.isInteger(tolerance)) return null;
		if (tolerance < 0 || tolerance > 64) return null;
		mark.tolerance = tolerance;
	}
	return mark;
}
function readMarks(value) {
	if (!Array.isArray(value) || value.length === 0 || value.length > 12) return null;
	const marks = [];
	for (const item of value) {
		if (!isRaw(item)) return null;
		const mark = item.kind === "box" ? readBox(item) : item.kind === "arrow" ? readArrow(item) : null;
		if (!mark) return null;
		marks.push(mark);
	}
	const pointsAtBox = (end) => end.box === void 0 || marks[end.box]?.kind === "box";
	return marks.every((mark) => mark.kind !== "arrow" || pointsAtBox(mark.from) && pointsAtBox(mark.to)) ? marks : null;
}
function readMeasures(value) {
	if (!Array.isArray(value) || value.length === 0 || value.length > 12) return null;
	const measures = value.map((item) => isRaw(item) && item.kind === "measure" ? readMeasure(item) : null);
	return measures.every((measure) => measure) ? measures : null;
}
// ../shared/src/ask.ts
const ASK_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
// ../shared/src/asks.ts
const MAX_TEXT = 2e4;
const MAX_PICKS$1 = 100;
const isNullableText = (value) => value === null || typeof value === "string" && value.length <= MAX_TEXT;
const isPickList = (value) => Array.isArray(value) && value.length >= 2 && value.length <= MAX_PICKS$1 && value.every((pick) => typeof pick === "string" && pick.length > 0 && pick.length <= MAX_TEXT) && new Set(value).size === value.length;
function readAskFields(value) {
	const fields = {};
	if (value.ask !== void 0) {
		if (typeof value.ask !== "string" || !ASK_ID.test(value.ask)) return null;
		fields.ask = value.ask;
	}
	if (value.choice !== void 0) {
		if (!isNullableText(value.choice) && !isPickList(value.choice)) return null;
		fields.choice = Array.isArray(value.choice) ? [...value.choice] : value.choice;
	}
	if (value.answer !== void 0) {
		if (!isNullableText(value.answer)) return null;
		fields.answer = value.answer;
	}
	if (value.note !== void 0) {
		if (value.note !== true) return null;
		fields.note = true;
	}
	if (value.submit !== void 0) {
		if (typeof value.submit !== "boolean") return null;
		fields.submit = value.submit;
	}
	if (value.asks !== void 0) {
		if (!Array.isArray(value.asks) || !value.asks.every((id) => typeof id === "string")) return null;
		fields.asks = value.asks;
	}
	if (value.remote !== void 0) {
		if (value.remote !== true) return null;
		fields.remote = true;
	}
	if (value.of !== void 0) {
		if (typeof value.of !== "string") return null;
		fields.of = value.of;
	}
	return fields;
}
const sameAskFields = (a, b) => JSON.stringify(readAskFields(a)) === JSON.stringify(readAskFields(b));
// ../shared/src/comments.ts
const withImages = (images) => images?.length ? { images: [...images] } : {};
const DIAGRAM_ID_MAX = 200;
const isDiagramId = (value) => typeof value === "string" && value.length > 0 && value.length <= DIAGRAM_ID_MAX;
function readDiagramTarget(value) {
	if (typeof value !== "object" || value === null) return null;
	const target = value;
	if (target.kind === "node") return isDiagramId(target.id) ? {
		kind: "node",
		id: target.id
	} : null;
	if (target.kind === "edge" && isDiagramId(target.from) && isDiagramId(target.to) && typeof target.index === "number" && Number.isSafeInteger(target.index) && target.index >= 0) return {
		kind: "edge",
		from: target.from,
		to: target.to,
		index: target.index
	};
	return null;
}
function sameDiagramTarget(a, b) {
	if (!a || !b) return a === b;
	if (a.kind === "node") return b.kind === "node" && a.id === b.id;
	return b.kind === "edge" && a.from === b.from && a.to === b.to && a.index === b.index;
}
const anchorBlockIds = (anchor) => anchor.blockIds ?? [anchor.blockId];
const isObject = (value) => typeof value === "object" && value !== null;
const documentAnchors = {
	read: (value) => {
		if (!isObject(value) || typeof value.blockId !== "string" || !value.blockId) return null;
		const { blockIds, textRanges } = value;
		const diagram = value.diagram === void 0 ? void 0 : readDiagramTarget(value.diagram);
		if (diagram === null || diagram && (blockIds !== void 0 || textRanges !== void 0)) return null;
		if (blockIds !== void 0 && (!Array.isArray(blockIds) || !blockIds.length || blockIds[0] !== value.blockId || !blockIds.every((id) => typeof id === "string" && id.length > 0 && id.length <= 100) || new Set(blockIds).size !== blockIds.length)) return null;
		const record = readAskFields(value);
		if (!record) return null;
		const ids = blockIds ?? [value.blockId];
		if (textRanges !== void 0 && (!Array.isArray(textRanges) || textRanges.length !== ids.length || !textRanges.every((range, index) => isObject(range) && range.blockId === ids[index] && typeof range.quote === "string" && range.quote.length <= 2e4 && typeof range.start === "number" && Number.isSafeInteger(range.start) && range.start >= 0 && Number.isSafeInteger(range.start + range.quote.length)))) return null;
		return {
			blockId: value.blockId,
			...blockIds ? { blockIds } : {},
			...diagram ? { diagram } : {},
			quote: typeof value.quote === "string" ? value.quote : "",
			...textRanges ? { textRanges: textRanges.map(({ blockId, quote, start }) => ({
				blockId,
				quote,
				start
			})) } : {},
			...record
		};
	},
	same: (a, b) => sameAskFields(a, b) && a.quote === b.quote && sameDiagramTarget(a.diagram, b.diagram) && anchorBlockIds(a).length === anchorBlockIds(b).length && anchorBlockIds(a).every((id, index) => id === anchorBlockIds(b)[index]) && a.textRanges?.length === b.textRanges?.length && (a.textRanges ?? []).every((range, index) => {
		const other = b.textRanges?.[index];
		return range.blockId === other?.blockId && range.quote === other.quote && range.start === other.start;
	}),
	missing: "a new thread needs anchor.blockId; dropped it"
};
const isSavedMessage = (m) => !!m.id && (m.author === "human" || m.author === "agent") && typeof m.text === "string" && typeof m.at === "string";
function savedComments(incoming, spec = documentAnchors) {
	const threads = [];
	for (const t of incoming.threads) {
		const anchor = spec.read(t.anchor);
		if (!t.id || !anchor || !t.statusAt || t.status !== "open" && t.status !== "resolved") continue;
		const messages = (t.messages ?? []).filter(isSavedMessage);
		const statusBy = t.statusBy === "human" || t.statusBy === "agent" ? { statusBy: t.statusBy } : {};
		threads.push({
			id: t.id,
			anchor,
			status: t.status,
			statusAt: t.statusAt,
			...statusBy,
			...typeof t.statusName === "string" && { statusName: t.statusName },
			messages
		});
	}
	return {
		version: 1,
		threads
	};
}
const stampOf = (m) => m.editedAt ?? m.at;
function mergeMessage(base, incoming, origin, now, warnings) {
	if (base.deleted) return base;
	const incomingStamp = incoming.editedAt ?? incoming.at ?? base.at;
	if (incomingStamp < stampOf(base)) return base;
	const textChanged = incoming.text !== void 0 && incoming.text !== base.text;
	const deleting = incoming.deleted === true;
	if (!textChanged && !deleting) return base;
	if (base.author === "human" && origin === "agent") {
		warnings.push(`message ${base.id}: the agent cannot change a human message; kept the original`);
		return base;
	}
	if (deleting) {
		const { images: _images, ...rest } = base;
		return {
			...rest,
			text: "",
			deleted: true,
			editedAt: now
		};
	}
	return {
		...base,
		text: incoming.text,
		editedAt: incomingStamp === stampOf(base) ? now : incomingStamp
	};
}
const personOf = (who) => ({
	...who?.name ? { name: who.name } : {},
	...who?.avatar ? { avatar: who.avatar } : {}
});
function mergeThread(base, incoming, origin, now, newId, warnings, name) {
	const messages = [...base.messages];
	for (const message of incoming.messages ?? []) {
		const index = message.id ? messages.findIndex((m) => m.id === message.id) : -1;
		if (index >= 0) {
			messages[index] = mergeMessage(messages[index], message, origin, now, warnings);
			continue;
		}
		const author = message.author ?? origin;
		if (!message.id && messages.some((m) => m.author === author && m.text === message.text)) continue;
		if (origin === "agent" && author === "human") {
			warnings.push(`thread ${base.id}: the agent cannot write human messages; dropped one`);
			continue;
		}
		if (typeof message.text !== "string" || message.text.length === 0) continue;
		messages.push({
			id: message.id ?? newId(),
			author,
			...personOf({ name }),
			text: message.text,
			at: message.at ?? now
		});
	}
	messages.sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
	let { status, statusAt, statusBy, statusName } = base;
	if (incoming.status && incoming.status !== base.status) {
		const stamp = incoming.statusAt && incoming.statusAt !== base.statusAt ? incoming.statusAt : now;
		if (stamp >= base.statusAt) {
			status = incoming.status;
			statusAt = stamp;
			statusBy = origin;
			statusName = name;
		}
	}
	return {
		...base,
		status,
		statusAt,
		statusName,
		...statusBy ? { statusBy } : {},
		messages
	};
}
function sameUnsavedThread(existing, incoming, spec) {
	const anchor = spec.read(incoming.anchor);
	return !!anchor && spec.same(existing.anchor, anchor) && existing.messages[0]?.text === incoming.messages?.[0]?.text;
}
function mergeComments(base, incoming, origin, now, newId, name, spec = documentAnchors) {
	const warnings = [];
	const threads = [...base.threads];
	const byId = /* @__PURE__ */ new Map();
	for (let i = 0; i < threads.length; i++) byId.set(threads[i].id, i);
	for (const thread of incoming.threads) {
		const index = thread.id ? byId.get(thread.id) ?? -1 : threads.findIndex((t) => sameUnsavedThread(t, thread, spec));
		if (index >= 0) {
			threads[index] = mergeThread(threads[index], thread, origin, now, newId, warnings, name);
			continue;
		}
		const anchor = spec.read(thread.anchor);
		if (!anchor) {
			warnings.push(spec.missing);
			continue;
		}
		const fresh = {
			id: thread.id ?? newId(),
			anchor,
			status: "open",
			statusAt: now,
			statusBy: origin,
			messages: []
		};
		byId.set(fresh.id, threads.length);
		threads.push(mergeThread(fresh, {
			...thread,
			status: thread.status ?? "open"
		}, origin, now, newId, warnings, name));
	}
	return {
		file: {
			version: 1,
			threads
		},
		warnings
	};
}
const updateThread = (file, threadId, update) => ({
	...file,
	threads: file.threads.map((thread) => thread.id === threadId ? update(thread) : thread)
});
const updateHumanMessage = (thread, messageId, update) => ({
	...thread,
	messages: thread.messages.map((m) => m.id === messageId && m.author === "human" && !m.deleted ? update(m) : m)
});
function openThread(anchor, author, text, now, newId, who, images) {
	return {
		id: newId(),
		anchor,
		status: "open",
		statusAt: now,
		statusBy: author,
		messages: [{
			id: newId(),
			author,
			...personOf(who),
			text,
			...withImages(images),
			at: now
		}]
	};
}
const CLIENT_THREAD_ID = /^[\w-]{10,64}$/;
const isClientThreadId = (value) => typeof value === "string" && CLIENT_THREAD_ID.test(value);
function humanThread(threads, anchor, op, now, newId, who) {
	if (op.threadId && threads.some((thread) => thread.id === op.threadId)) return null;
	const thread = openThread(anchor, "human", op.text, now, newId, who, op.images);
	return isClientThreadId(op.threadId) ? {
		...thread,
		id: op.threadId
	} : thread;
}
const isDraftThread = (thread) => thread.messages.length > 0 && thread.messages.every((m) => m.draft);
function sendDrafts(file, now) {
	return {
		...file,
		threads: file.threads.map((thread) => {
			if (!thread.messages.some((m) => m.draft)) return thread;
			const held = isDraftThread(thread);
			const messages = thread.messages.map((m) => {
				if (!m.draft) return m;
				const { draft: _draft, editedAt: _editedAt, ...sent } = m;
				return {
					...sent,
					at: now
				};
			}).sort((a, b) => a.at.localeCompare(b.at));
			return held && thread.statusBy === "human" ? {
				...thread,
				statusAt: now,
				messages
			} : {
				...thread,
				messages
			};
		})
	};
}
function applyThreadOp(file, op, now, newId, who) {
	switch (op.op) {
		case "send": return sendDrafts(file, now);
		case "reply": return updateThread(file, op.threadId, (t) => ({
			...t,
			messages: [...t.messages, {
				id: newId(),
				author: "human",
				...personOf(who),
				text: op.text,
				...withImages(op.images),
				at: now
			}]
		}));
		case "edit": return updateThread(file, op.threadId, (t) => updateHumanMessage(t, op.messageId, (m) => ({
			...m,
			text: op.text,
			editedAt: now
		})));
		case "delete": return updateThread(file, op.threadId, (t) => updateHumanMessage(t, op.messageId, ({ images: _images, ...m }) => ({
			...m,
			text: "",
			deleted: true,
			editedAt: now
		})));
		case "resolve":
		case "reopen": return updateThread(file, op.threadId, (t) => ({
			...t,
			status: op.op === "resolve" ? "resolved" : "open",
			statusAt: now,
			statusBy: "human",
			statusName: who?.name
		}));
	}
}
function applyAgentThreadOp(file, op, now, newId, name) {
	if (!file.threads.some((t) => t.id === op.threadId)) throw new Error(`no thread ${op.threadId}`);
	if (op.op === "resolve") return {
		file: updateThread(file, op.threadId, (t) => ({
			...t,
			status: "resolved",
			statusAt: now,
			statusBy: "agent",
			statusName: name
		})),
		threadId: op.threadId
	};
	const message = {
		id: newId(),
		author: "agent",
		...personOf({ name }),
		text: op.text,
		...withImages(op.images),
		at: now
	};
	return {
		file: updateThread(file, op.threadId, (t) => ({
			...t,
			messages: [...t.messages, message]
		})),
		threadId: op.threadId,
		messageId: message.id
	};
}
function createAnchorCommentOps(spec, options) {
	return {
		empty: () => ({
			version: 1,
			threads: []
		}),
		saved: (incoming) => savedComments(incoming, spec),
		merge: (base, incoming, origin, now, newId, name) => mergeComments(base, incoming, origin, now, newId, name, spec),
		applyHuman: (file, op, now, newId, who) => {
			if (op.op !== "create") return applyThreadOp(file, op, now, newId, who);
			const anchor = options?.validateCreate ? spec.read(op.anchor) : op.anchor;
			if (!anchor) return file;
			const thread = humanThread(file.threads, anchor, op, now, newId, who);
			return thread ? {
				...file,
				threads: [...file.threads, thread]
			} : file;
		},
		applyAgent: (file, op, now, newId, name) => {
			if (op.op !== "add") return applyAgentThreadOp(file, op, now, newId, name);
			const thread = openThread(op.anchor, "agent", op.text, now, newId, { name }, op.images);
			return {
				file: {
					...file,
					threads: [...file.threads, thread]
				},
				threadId: thread.id,
				messageId: thread.messages[0].id
			};
		}
	};
}
// ../shared/src/board-comments.ts
const MAX_ID = 100;
const MAX_PATH = 2e3;
const MAX_NODES = 50;
const isName = (value, max = MAX_ID) => typeof value === "string" && value.length > 0 && value.length <= max;
const isFiniteNumber = (value) => typeof value === "number" && Number.isFinite(value);
const isFraction = (value) => isFiniteNumber(value) && value >= 0 && value <= 1;
function readNodes(value) {
	if (!Array.isArray(value) || value.length === 0 || value.length > MAX_NODES) return null;
	const nodes = [];
	for (const node of value) {
		if (!isObject(node) || !isName(node.board) || !isName(node.path, MAX_PATH)) return null;
		const name = readNodeName(node.name);
		if (!name) return null;
		nodes.push({
			board: node.board,
			path: node.path,
			...name
		});
	}
	return nodes;
}
function readHashes(value) {
	if (!isObject(value) || Array.isArray(value)) return null;
	const entries = Object.entries(value);
	if (entries.length > MAX_NODES || !entries.every(([board, hash]) => isName(board) && isName(hash))) return null;
	return Object.fromEntries(entries);
}
const MAX_PICKS = 32;
function readChoice(value) {
	if (value === null || isName(value)) return value;
	if (!Array.isArray(value) || value.length < 2 || value.length > MAX_PICKS) return void 0;
	if (!value.every((pick) => isName(pick)) || new Set(value).size !== value.length) return void 0;
	return [...value];
}
function readBoardAnchor(value) {
	if (!isObject(value) || !isName(value.page) || !isFiniteNumber(value.x) || !isFiniteNumber(value.y)) return null;
	const anchor = {
		page: value.page,
		x: value.x,
		y: value.y
	};
	if (value.board !== void 0) {
		if (!isName(value.board)) return null;
		anchor.board = value.board;
	}
	if (value.group !== void 0) {
		if (!isName(value.group)) return null;
		anchor.group = value.group;
	}
	if (value.verdict !== void 0) {
		if (!anchor.group || value.verdict !== "pass" && value.verdict !== "reject") return null;
		anchor.verdict = value.verdict;
	}
	if (value.choice !== void 0) {
		const choice = readChoice(value.choice);
		if (!anchor.group || choice === void 0) return null;
		anchor.choice = choice;
	}
	if (value.round !== void 0) {
		if (!isName(value.round)) return null;
		anchor.round = value.round;
	}
	if (value.submit !== void 0) {
		if (!anchor.round || typeof value.submit !== "boolean") return null;
		anchor.submit = value.submit;
	}
	if (value.nodes !== void 0) {
		const nodes = readNodes(value.nodes);
		if (!nodes) return null;
		anchor.nodes = nodes;
	}
	if (value.offset !== void 0) {
		const offset = value.offset;
		if (!anchor.nodes || !isObject(offset) || !isFraction(offset.x) || !isFraction(offset.y)) return null;
		anchor.offset = {
			x: offset.x,
			y: offset.y
		};
	}
	if (value.marks !== void 0) {
		const marks = readMarks(value.marks);
		if (!marks) return null;
		anchor.marks = marks;
	}
	if (value.measures !== void 0) {
		const measures = readMeasures(value.measures);
		if (!measures || (anchor.marks?.length ?? 0) + measures.length > 12) return null;
		anchor.measures = measures;
	}
	if (value.hashes !== void 0) {
		const hashes = readHashes(value.hashes);
		if (!hashes) return null;
		anchor.hashes = hashes;
	}
	return anchor;
}
const boardOps = createAnchorCommentOps({
	read: readBoardAnchor,
	same: (a, b) => a.page === b.page && a.board === b.board && a.group === b.group && a.verdict === b.verdict && JSON.stringify(a.choice) === JSON.stringify(b.choice) && a.round === b.round && a.submit === b.submit && a.x === b.x && a.y === b.y,
	missing: "a new thread needs a board anchor (page, x, y); dropped it"
});
boardOps.empty;
boardOps.saved;
boardOps.merge;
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
const typed = (argv) => argv[0] === process.execPath && argv[1] === process.argv[1] ? [
	"npx",
	"artideck",
	...argv.slice(2)
] : argv;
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
	if (wire.error) {
		for (const action of actions) if (action.kind === "command") lines.push(`${clean(action.label ?? "Next")}: ${typed(action.argv).map(quote).join(" ")}`);
	}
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
		"timeout": { "type": "string" },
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
		"yes": { "type": "boolean" },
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
		"image": { "type": "string" },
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
		"timeout": { "type": "string" },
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
		"yes": { "type": "boolean" },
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
		"image": { "type": "string" },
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
			"timeout": { "type": "string" },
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
			"yes": { "type": "boolean" },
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
			"image": { "type": "string" },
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
