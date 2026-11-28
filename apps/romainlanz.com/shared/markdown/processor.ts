import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkDirective from 'remark-directive';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { markdownDirectives } from './directives.js';
import type { Root } from 'hast';

/**
 * Wraps each table in `<div class="table-wrapper">` so articles can widen it
 * past the text column and scroll it horizontally on small screens.
 * The wrapper is a focusable, named region so keyboard users can scroll it.
 */
function rehypeWrapTables() {
	return (tree: Root) => {
		visit(tree, 'element', (node, index, parent) => {
			if (node.tagName !== 'table' || !parent || index === undefined) {
				return;
			}

			parent.children[index] = {
				type: 'element',
				tagName: 'div',
				properties: { className: ['table-wrapper'], role: 'region', ariaLabel: 'Tableau', tabIndex: 0 },
				children: [node],
			};
		});
	};
}

function createMarkdownRehypeProcessor() {
	return unified()
		.use(remarkParse)
		.use(remarkDirective)
		.use(remarkGfm)
		.use(markdownDirectives)
		.use(remarkRehype, { allowDangerousHtml: true })
		.use(rehypeWrapTables);
}

type MarkdownProcessorOptions = {
	configureRehype?: (processor: ReturnType<typeof createMarkdownRehypeProcessor>) => void;
};

export function createMarkdownProcessor(options: MarkdownProcessorOptions = {}) {
	const processor = createMarkdownRehypeProcessor();

	options.configureRehype?.(processor);

	return processor.use(rehypeRaw).use(rehypeStringify);
}
