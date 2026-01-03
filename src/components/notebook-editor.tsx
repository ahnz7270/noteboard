'use client'

import { useState, useCallback, useEffect, useMemo } from 'react';
import type { CSSProperties } from 'react';
import { updateNotebookContentAction } from '@/app/actions/notebook-actions';
import { ArrowLeft, ArrowRight, Save, Plus, Activity, Square, Diamond, StickyNote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import Link from 'next/link';
import ReactFlow, { 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  addEdge,
  Connection,
  Edge,
  Node,
  Handle,
  Position,
  NodeResizer,
  NodeProps,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

type PageType = 'text' | 'diagram';
interface Page {
  type: PageType;
  content: string;
  nodes?: Node[];
  edges?: Edge[];
}

interface Notebook {
  id: string;
  title: string;
  content: unknown;
  isPublic: boolean;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

type DiagramKind = 'process' | 'decision' | 'note';
type TextAlign = 'left' | 'center' | 'right';
type EditableNodeData = { label: string; kind: DiagramKind; canEdit: boolean; align?: TextAlign; fontSize?: number };

function EditableDiagramNode({ id, data, selected }: NodeProps<EditableNodeData>) {
  const { setNodes } = useReactFlow();
  const [value, setValue] = useState(String(data.label || ''));

  const isDecision = data.kind === 'decision';
  const isNote = data.kind === 'note';

  const fontSize = typeof data.fontSize === 'number' ? data.fontSize : 14;
  const align: TextAlign = data.align === 'left' || data.align === 'right' || data.align === 'center' ? data.align : 'center';

  const baseHandleStyle = useMemo(
    () =>
      ({
        width: 6,
        height: 6,
        borderRadius: 9999,
        border: 'none',
        background: '#000000',
        zIndex: 30,
      }) satisfies CSSProperties,
    []
  );

  const topHandleStyle = useMemo(() => ({ ...baseHandleStyle, top: -3 } satisfies CSSProperties), [baseHandleStyle]);
  const rightHandleStyle = useMemo(() => ({ ...baseHandleStyle, right: -3 } satisfies CSSProperties), [baseHandleStyle]);
  const bottomHandleStyle = useMemo(() => ({ ...baseHandleStyle, bottom: -3 } satisfies CSSProperties), [baseHandleStyle]);
  const leftHandleStyle = useMemo(() => ({ ...baseHandleStyle, left: -3 } satisfies CSSProperties), [baseHandleStyle]);

  const update = (next: string) => {
    setValue(next);
    setNodes((current) =>
      current.map((n) =>
        n.id === id
          ? {
              ...n,
              data: {
                ...(n.data as EditableNodeData),
                label: next,
              },
            }
          : n
      )
    );
  };

  const textAlignStyle: CSSProperties = isNote
    ? { textAlign: align, fontSize }
    : { textAlign: align, fontSize };

  if (!data.canEdit) {
    return (
      <div className="w-full h-full relative flex items-center justify-center">
        <Handle type="target" position={Position.Top} id="t" style={topHandleStyle} />
        <Handle type="source" position={Position.Top} id="ts" style={topHandleStyle} />
        <Handle type="target" position={Position.Right} id="r" style={rightHandleStyle} />
        <Handle type="source" position={Position.Right} id="rs" style={rightHandleStyle} />
        <Handle type="target" position={Position.Bottom} id="b" style={bottomHandleStyle} />
        <Handle type="source" position={Position.Bottom} id="bs" style={bottomHandleStyle} />
        <Handle type="target" position={Position.Left} id="l" style={leftHandleStyle} />
        <Handle type="source" position={Position.Left} id="ls" style={leftHandleStyle} />
        {isDecision && (
          <div
            className="absolute inset-0"
            style={{
              transform: 'rotate(45deg) scale(0.92)',
              border: '1px solid rgba(219, 39, 119, 0.35)',
              background: 'rgba(255,255,255,0.9)',
              boxShadow: '0 10px 30px rgba(219, 39, 119, 0.15)',
              borderRadius: 12,
              pointerEvents: 'none',
            }}
          />
        )}
        <div
          className={`text-sm font-semibold text-black w-full ${isNote ? 'h-full' : ''}`}
          style={textAlignStyle}
        >
          {value}
        </div>
      </div>
    );
  }

  if (isNote) {
    return (
      <div className="w-full h-full relative">
        <NodeResizer isVisible={selected} minWidth={160} minHeight={80} lineStyle={{ borderColor: '#000' }} handleStyle={{ background: '#000', border: 'none' }} />
        <Handle type="target" position={Position.Top} id="t" style={topHandleStyle} />
        <Handle type="source" position={Position.Top} id="ts" style={topHandleStyle} />
        <Handle type="target" position={Position.Right} id="r" style={rightHandleStyle} />
        <Handle type="source" position={Position.Right} id="rs" style={rightHandleStyle} />
        <Handle type="target" position={Position.Bottom} id="b" style={bottomHandleStyle} />
        <Handle type="source" position={Position.Bottom} id="bs" style={bottomHandleStyle} />
        <Handle type="target" position={Position.Left} id="l" style={leftHandleStyle} />
        <Handle type="source" position={Position.Left} id="ls" style={leftHandleStyle} />
        <textarea
          value={value}
          onChange={(e) => update(e.target.value)}
          className="nodrag w-full h-full bg-transparent resize-none focus:outline-none font-semibold text-black leading-snug"
          style={textAlignStyle}
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full relative flex items-center justify-center">
      <NodeResizer isVisible={selected} minWidth={140} minHeight={60} lineStyle={{ borderColor: '#000' }} handleStyle={{ background: '#000', border: 'none' }} />
      <Handle type="target" position={Position.Top} id="t" style={topHandleStyle} />
      <Handle type="source" position={Position.Top} id="ts" style={topHandleStyle} />
      <Handle type="target" position={Position.Right} id="r" style={rightHandleStyle} />
      <Handle type="source" position={Position.Right} id="rs" style={rightHandleStyle} />
      <Handle type="target" position={Position.Bottom} id="b" style={bottomHandleStyle} />
      <Handle type="source" position={Position.Bottom} id="bs" style={bottomHandleStyle} />
      <Handle type="target" position={Position.Left} id="l" style={leftHandleStyle} />
      <Handle type="source" position={Position.Left} id="ls" style={leftHandleStyle} />
      {isDecision && (
        <div
          className="absolute inset-0"
          style={{
            transform: 'rotate(45deg) scale(0.92)',
            border: '1px solid rgba(219, 39, 119, 0.35)',
            background: 'rgba(255,255,255,0.9)',
            boxShadow: '0 10px 30px rgba(219, 39, 119, 0.15)',
            borderRadius: 12,
            pointerEvents: 'none',
          }}
        />
      )}
      <div
        className={isDecision ? "w-full h-full px-3 flex items-center justify-center relative" : "w-full px-2 relative"}
      >
        <input
          value={value}
          onChange={(e) => update(e.target.value)}
          className={isDecision ? "nodrag w-full bg-transparent focus:outline-none font-semibold text-black relative text-center" : "nodrag w-full bg-transparent focus:outline-none font-semibold text-black relative"}
          style={textAlignStyle}
          spellCheck={false}
        />
      </div>
    </div>
  );
}

export default function NotebookEditor({ notebook, canEdit }: { notebook: Notebook; canEdit: boolean }) {
  const [pages, setPages] = useState<Page[]>(() => {
    const content = notebook.content as { pages?: Page[] } | null;
    return content?.pages || [{ type: 'text', content: '' }];
  });
  const [currentPage, setCurrentPage] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // Diagram State
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  const nodeTypes = useMemo(() => ({ editable: EditableDiagramNode }), []);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const selectedNode = useMemo(() => (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : undefined), [nodes, selectedNodeId]);
  const selectedNodeData = useMemo(() => (selectedNode?.data as EditableNodeData | undefined), [selectedNode]);

  const updateSelectedNodeData = useCallback(
    (patch: Partial<EditableNodeData>) => {
      if (!selectedNodeId) return;
      setNodes((current) =>
        current.map((n) =>
          n.id === selectedNodeId
            ? { ...n, data: { ...(n.data as EditableNodeData), ...patch } satisfies EditableNodeData }
            : n
        )
      );
    },
    [selectedNodeId, setNodes]
  );

  const normalizeNodes = useCallback(
    (raw: Node[] | undefined) => {
      return (raw || [])
        .map((n) => {
          const rawStyle = (n.style || {}) as Record<string, unknown>;
          const transformValue = rawStyle.transform;
          const isDecision =
            typeof transformValue === 'string' && String(transformValue).toLowerCase().includes('rotate(45deg)');
          const isNote = typeof rawStyle.borderLeft === 'string' && String(rawStyle.borderLeft).length > 0;

          const rawData = (n.data && typeof n.data === 'object' ? (n.data as Record<string, unknown>) : {}) as Record<
            string,
            unknown
          >;
          const rawLabel = rawData.label;
          const labelString = typeof rawLabel === 'string' ? rawLabel : '';
          const hasAnyStyle = Object.keys(rawStyle).length > 0;
          if (!hasAnyStyle && (labelString === 'Start' || labelString === 'Process') && rawData.kind === 'process') {
            return null;
          }

          const kindFromData = rawData.kind;
          const kind: DiagramKind =
            kindFromData === 'process' || kindFromData === 'decision' || kindFromData === 'note'
              ? kindFromData
            : isDecision
              ? 'decision'
              : isNote
                ? 'note'
                : 'process';

          const label =
            typeof rawLabel === 'string'
              ? rawLabel
              : kind === 'decision'
                ? 'Decision'
                : kind === 'note'
                  ? 'Note'
                  : 'Process';

        const alignFromData = rawData.align;
        const align: TextAlign =
          alignFromData === 'left' || alignFromData === 'center' || alignFromData === 'right' ? alignFromData : 'center';
        const fontSizeFromData = rawData.fontSize;
        const fontSize = typeof fontSizeFromData === 'number' ? fontSizeFromData : 14;

          const cleanedStyle = { ...rawStyle };
          delete (cleanedStyle as Record<string, unknown>).transform;
          const finalStyle: CSSProperties =
            kind === 'decision'
              ? {
                  width: typeof cleanedStyle.width === 'number' ? cleanedStyle.width : 140,
                  height: typeof cleanedStyle.height === 'number' ? cleanedStyle.height : 140,
                  background: 'transparent',
                  border: 'none',
                  boxShadow: 'none',
                }
              : (cleanedStyle as unknown as CSSProperties);

        return {
          ...n,
          type: 'editable',
          style: finalStyle,
          data: { label, kind, canEdit, align, fontSize } satisfies EditableNodeData,
        };
        })
        .filter(Boolean) as Node[];
    },
    [canEdit]
  );

  // Update internal diagram state when switching pages
  useEffect(() => {
    const page = pages[currentPage];
    if (page.type === 'diagram') {
      setNodes(normalizeNodes(page.nodes));
      setEdges(page.edges || []);
    }
  }, [currentPage, pages, setNodes, setEdges, normalizeNodes]); 

  const onConnect = useCallback((params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const addDiagramNode = (kind: 'process' | 'decision' | 'note') => {
    if (!canEdit) return;

    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const base = nodes[nodes.length - 1]?.position || { x: 120, y: 120 };
    const position = { x: base.x + 60, y: base.y + 60 };

    const commonStyle = {
      border: '1px solid rgba(219, 39, 119, 0.35)',
      background: 'rgba(255,255,255,0.9)',
      color: '#831843',
      boxShadow: '0 10px 30px rgba(219, 39, 119, 0.15)',
    } as const;

    if (kind === 'decision') {
      setNodes((current) => [
        ...current,
        {
          id,
          position,
          data: {
            label: 'Decision',
            kind: 'decision',
            canEdit,
            align: 'center',
            fontSize: 14,
          },
          type: 'editable',
          style: {
            ...commonStyle,
            width: 140,
            height: 140,
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
          },
        },
      ]);
      return;
    }

    if (kind === 'note') {
      setNodes((current) => [
        ...current,
        {
          id,
          position,
          data: { label: 'Note', kind: 'note', canEdit, align: 'left', fontSize: 14 },
          type: 'editable',
          style: {
            ...commonStyle,
            borderLeft: '6px solid rgba(219, 39, 119, 0.75)',
            borderRadius: 12,
            padding: 12,
            width: 220,
          },
        },
      ]);
      return;
    }

    setNodes((current) => [
      ...current,
      {
        id,
        position,
        data: { label: 'Process', kind: 'process', canEdit, align: 'center', fontSize: 14 },
        type: 'editable',
        style: {
          ...commonStyle,
          borderRadius: 12,
          padding: 12,
          width: 200,
        },
      },
    ]);
  };

  const saveCurrentPageToState = () => {
    if (pages[currentPage].type === 'diagram') {
      const newPages = [...pages];
      newPages[currentPage] = {
        ...newPages[currentPage],
        nodes: nodes,
        edges: edges
      };
      setPages(newPages);
      return newPages;
    }
    return pages;
  };

  const handleSave = async () => {
    setIsSaving(true);
    const currentPages = saveCurrentPageToState();
    const result = await updateNotebookContentAction(notebook.id, { pages: currentPages });
    if (result.success) {
      toast.success("Changes saved successfully");
    } else {
      toast.error("Failed to save changes");
    }
    setIsSaving(false);
  };

  const addPage = () => {
    const currentPages = saveCurrentPageToState();
    const newPage: Page = { type: 'text', content: '' };
    const newPages = [...currentPages, newPage];
    setPages(newPages);
    setCurrentPage(newPages.length - 1);
  };

  const changePage = (delta: number) => {
    saveCurrentPageToState();
    setCurrentPage(prev => Math.max(0, Math.min(pages.length - 1, prev + delta)));
  };

  const toggleType = () => {
    const newPages = [...pages];
    const current = newPages[currentPage];
    if (current.type === 'text') {
       newPages[currentPage] = { 
         type: 'diagram' as const, 
         content: '', 
         nodes: [],
         edges: [] 
       };
    } else {
       newPages[currentPage] = { type: 'text' as const, content: '' };
    }
    setPages(newPages);
    if (newPages[currentPage].type === 'diagram') {
       setNodes(normalizeNodes(newPages[currentPage].nodes));
       setEdges(newPages[currentPage].edges || []);
    }
  };

  const updateText = (text: string) => {
    const newPages = [...pages];
    newPages[currentPage].content = text;
    setPages(newPages);
  };

  return (
    <div className="relative w-[min(900px,96vw)] h-[min(680px,82vh)] bg-[#FDF2F8] border-8 border-pink-900 shadow-[0_0_0_4px_#FBCFE8,20px_20px_40px_rgba(0,0,0,0.5)] flex flex-col rounded-r-lg">
      {/* Header */}
      <div className="h-14 border-b-4 border-pink-200 flex justify-between items-center px-4 sm:px-6 bg-pink-100/50 gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Button asChild variant="ghost" size="sm" className="text-pink-900 hover:bg-pink-200">
            <Link href="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit
            </Link>
          </Button>
          <span className="font-display text-pink-900 text-lg truncate">{notebook.title}</span>
        </div>
        <div className="flex gap-2 shrink-0">
          {canEdit && (
            <>
              <Button 
                variant="ghost"
                size="sm"
                onClick={toggleType} 
                className="font-display text-xs text-pink-800 hover:bg-pink-200" 
              >
                <Activity className="w-4 h-4 mr-2" />
                {pages[currentPage].type === 'text' ? 'Diagram Mode' : 'Text Mode'}
              </Button>
              <Button 
                variant="ghost"
                size="icon"
                onClick={handleSave} 
                className="hover:bg-pink-200"
                disabled={isSaving}
              >
                <Save className={`w-5 h-5 text-pink-700 ${isSaving ? 'animate-pulse' : ''}`} />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 overflow-hidden relative">
        <div className="absolute top-4 right-6 font-display text-pink-300 text-sm pointer-events-none select-none">
           {currentPage + 1} / {pages.length}
        </div>

        {pages[currentPage].type === 'text' ? (
          canEdit ? (
            <textarea 
              className="w-full h-full bg-transparent resize-none focus:outline-none font-sans text-xl text-pink-950 leading-loose p-2 border-none ring-0 placeholder:text-pink-300"
              value={pages[currentPage].content}
              onChange={(e) => updateText(e.target.value)}
              placeholder="Once upon a time..."
              spellCheck={false}
            />
          ) : (
            <div className="w-full h-full font-sans text-xl text-pink-950 leading-loose whitespace-pre-wrap p-2">
              {pages[currentPage].content}
            </div>
          )
        ) : (
          <div className="w-full h-full border-2 border-dashed border-pink-200 rounded-lg overflow-hidden bg-white/50">
             <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onSelectionChange={(selection) => {
                  const first = selection.nodes?.[0];
                  setSelectedNodeId(first?.id || null);
                }}
                onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                onPaneClick={() => setSelectedNodeId(null)}
                nodeTypes={nodeTypes}
                fitView
                nodesDraggable={canEdit}
                nodesConnectable={canEdit}
                elementsSelectable={canEdit}
                panOnDrag={true}
                zoomOnScroll={true}
             >
               <Background color="#FBCFE8" gap={20} size={2} />
               <Controls className="!bg-white !border-pink-200 !shadow-sm" />
             </ReactFlow>

             {canEdit && (
               <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur border border-pink-200 rounded-2xl p-2 shadow-sm">
                 <Button type="button" variant="ghost" size="sm" className="h-9 px-3 rounded-xl hover:bg-pink-100 text-black" onClick={() => addDiagramNode('process')}>
                   <Square className="w-4 h-4 mr-2 text-black" />
                   Process
                 </Button>
                 <Button type="button" variant="ghost" size="sm" className="h-9 px-3 rounded-xl hover:bg-pink-100 text-black" onClick={() => addDiagramNode('decision')}>
                   <Diamond className="w-4 h-4 mr-2 text-black" />
                   Decision
                 </Button>
                 <Button type="button" variant="ghost" size="sm" className="h-9 px-3 rounded-xl hover:bg-pink-100 text-black" onClick={() => addDiagramNode('note')}>
                   <StickyNote className="w-4 h-4 mr-2 text-black" />
                   Note
                 </Button>
               </div>
             )}

             {canEdit && (
               <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/80 backdrop-blur border border-pink-200 rounded-2xl p-2 shadow-sm">
                 <select
                   value={selectedNodeData?.align || 'center'}
                   onChange={(e) => updateSelectedNodeData({ align: e.target.value as TextAlign })}
                   disabled={!selectedNodeId}
                   className="h-9 rounded-xl bg-white/90 border border-pink-200 px-3 text-xs font-semibold text-black disabled:opacity-50"
                 >
                   <option value="left">Left</option>
                   <option value="center">Center</option>
                   <option value="right">Right</option>
                 </select>
                 <select
                   value={String(selectedNodeData?.fontSize || 14)}
                   onChange={(e) => updateSelectedNodeData({ fontSize: Number(e.target.value) })}
                   disabled={!selectedNodeId}
                   className="h-9 rounded-xl bg-white/90 border border-pink-200 px-3 text-xs font-semibold text-black disabled:opacity-50"
                 >
                   <option value="12">12</option>
                   <option value="14">14</option>
                   <option value="16">16</option>
                   <option value="18">18</option>
                   <option value="20">20</option>
                   <option value="24">24</option>
                 </select>
               </div>
             )}
          </div>
        )}
      </div>

      {/* Footer / Controls */}
      <div className="h-16 sm:h-20 border-t-4 border-pink-200 flex justify-between items-center px-4 sm:px-8 bg-pink-50/80">
         <Button 
           variant="ghost"
           onClick={() => changePage(-1)} 
           disabled={currentPage === 0}
           className="font-display text-pink-900 hover:bg-pink-100"
         >
           <ArrowLeft className="w-5 h-5 mr-2" /> Prev
         </Button>

         {canEdit && (
           <Button 
             onClick={addPage} 
             size="icon"
             className="w-12 h-12 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all border-4 border-pink-200"
           >
             <Plus className="w-6 h-6" />
           </Button>
         )}

         <Button 
           variant="ghost"
           onClick={() => changePage(1)} 
           disabled={currentPage === pages.length - 1}
           className="font-display text-pink-900 hover:bg-pink-100"
         >
           Next <ArrowRight className="w-5 h-5 ml-2" />
         </Button>
      </div>
    </div>
  );
}
