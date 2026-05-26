import { useState } from 'react';
import type { SyllabusNode } from '@/models/Exam';

interface SyllabusSectionProps {
  syllabus: SyllabusNode[];
}

interface TreeNodeProps {
  node: SyllabusNode;
  level: number;
}

function TreeNode({ node, level }: TreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const hasChildren = node.children && node.children.length > 0;

  // Max 3 levels: 0 = subject, 1 = topic, 2 = sub-topic
  const canExpand = hasChildren && level < 2;

  const indentClass = level === 0 ? 'pl-0' : level === 1 ? 'pl-4' : 'pl-8';

  const textStyles = [
    'text-lg font-semibold text-gray-800',   // level 0: subject
    'text-base font-medium text-gray-700',   // level 1: topic
    'text-sm text-gray-600',                 // level 2: sub-topic
  ];

  return (
    <li className={indentClass} role="treeitem" aria-expanded={canExpand ? isExpanded : undefined}>
      <div className="flex items-center gap-2 py-2">
        {canExpand ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center justify-center w-5 h-5 rounded transition-transform duration-200 motion-reduce:transition-none text-indigo-600 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            aria-expanded={isExpanded}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${node.title}`}
          >
            <svg
              className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ) : hasChildren ? (
          // Level 2 nodes with children: show a dot indicator (children won't be rendered beyond level 2)
          <span className="w-5 h-5 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400" aria-hidden="true" />
          </span>
        ) : (
          <span className="w-5 h-5 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400" aria-hidden="true" />
          </span>
        )}
        <span className={textStyles[level]}>{node.title}</span>
      </div>
      {canExpand && isExpanded && node.children && (
        <ul role="group" className="border-l-2 border-gray-200 ml-2">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function SyllabusSection({ syllabus }: SyllabusSectionProps) {
  if (!syllabus || syllabus.length === 0) {
    return (
      <section aria-labelledby="syllabus-heading" className="py-6">
        <h2
          id="syllabus-heading"
          className="text-2xl font-bold text-gray-800 mb-4"
        >
          Syllabus
        </h2>
        <p className="text-gray-500 italic">Coming soon</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="syllabus-heading" className="py-6">
      <h2
        id="syllabus-heading"
        className="text-2xl font-bold text-gray-800 mb-4"
      >
        Syllabus
      </h2>
      <ul role="tree" className="space-y-1">
        {syllabus.map((node) => (
          <TreeNode key={node.id} node={node} level={0} />
        ))}
      </ul>
    </section>
  );
}
