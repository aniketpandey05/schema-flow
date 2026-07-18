import React from 'react';
import { HeaderToolbar } from './components/toolbar/HeaderToolbar';
import { PipelineCanvas } from './components/canvas/PipelineCanvas';
import { SchemaInspectorPanel } from './components/editor/SchemaInspectorPanel';

export function App() {
  return (
    <div className="flex flex-col w-screen h-screen overflow-hidden bg-[#090d16] text-slate-100 antialiased">
      {/* Top Navigation Bar */}
      <HeaderToolbar />

      {/* Main Studio Canvas & Inspector Workspace */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Left / Center Canvas */}
        <div className="flex-1 relative h-full">
          <PipelineCanvas />
        </div>

        {/* Right Collapsible Schema Inspector */}
        <SchemaInspectorPanel />
      </div>
    </div>
  );
}

export default App;
