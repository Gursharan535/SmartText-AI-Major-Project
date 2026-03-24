// Major Project/ frontend/src/components/MindMap.tsx
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { motion } from 'motion/react';
import { Maximize2, Minimize2, RefreshCw } from 'lucide-react';

interface MindMapProps {
  data: {
    center: string;
    branches: {
      label: string;
      subItems: string[];
    }[];
  };
}

const MindMap: React.FC<MindMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const width = 800;
    const height = 600;

    // Clear previous content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .attr("width", "100%")
      .attr("height", "100%")
      .style("cursor", "grab");

    const g = svg.append("g");

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Transform data to D3 hierarchy
    const rootData: any = {
      name: data.center,
      children: data.branches.map(branch => ({
        name: branch.label,
        children: branch.subItems.map(item => ({ name: item }))
      }))
    };

    const root = d3.hierarchy(rootData);
    
    // Tree layout
    const treeLayout = d3.tree<any>().size([2 * Math.PI, 250]);
    treeLayout(root);

    // Radial coordinate conversion
    const radialPoint = (x: number, y: number): [number, number] => {
      return [(y * Math.cos(x - Math.PI / 2)) + width / 2, (y * Math.sin(x - Math.PI / 2)) + height / 2];
    };

    // Links
    g.append("g")
      .attr("fill", "none")
      .attr("stroke", "#10b981")
      .attr("stroke-opacity", 0.4)
      .attr("stroke-width", 1.5)
      .selectAll("path")
      .data(root.links())
      .join("path")
      .attr("d", d3.linkRadial<any, any>()
        .angle(d => d.x)
        .radius(d => d.y) as any)
      .attr("transform", `translate(${width / 2},${height / 2})`);

    // Nodes
    const node = g.append("g")
      .selectAll("g")
      .data(root.descendants())
      .join("g")
      .attr("transform", d => {
        const [x, y] = radialPoint(d.x, d.y);
        return `translate(${x},${y})`;
      });

    // Node circles
    node.append("circle")
      .attr("fill", d => d.depth === 0 ? "#0f172a" : d.depth === 1 ? "#10b981" : "#fff")
      .attr("stroke", d => d.depth === 2 ? "#e2e8f0" : "none")
      .attr("stroke-width", 1.5)
      .attr("r", d => d.depth === 0 ? 12 : d.depth === 1 ? 8 : 4);

    // Node labels
    node.append("text")
      .attr("dy", "0.31em")
      .attr("x", d => d.x < Math.PI ? 12 : -12)
      .attr("text-anchor", d => d.x < Math.PI ? "start" : "end")
      .attr("transform", d => d.x >= Math.PI ? "rotate(180)" : null)
      .text(d => d.data.name)
      .attr("fill", d => d.depth === 0 ? "#0f172a" : "#475569")
      .attr("font-weight", d => d.depth === 0 ? "bold" : d.depth === 1 ? "600" : "normal")
      .attr("font-size", d => d.depth === 0 ? "16px" : d.depth === 1 ? "14px" : "12px")
      .clone(true).lower()
      .attr("stroke", "white")
      .attr("stroke-width", 3);

    // Initial center
    svg.call(zoom.transform, d3.zoomIdentity.translate(0, 0).scale(1));

  }, [data]);

  const handleReset = () => {
    if (!svgRef.current) return;
    d3.select(svgRef.current).transition().duration(750).call(
      d3.zoom<SVGSVGElement, unknown>().transform as any, 
      d3.zoomIdentity
    );
  };

  return (
    <div className="relative w-full bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden group" ref={containerRef}>
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button 
          onClick={handleReset}
          className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors shadow-sm"
          title="Reset View"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      
      <div className="absolute bottom-4 left-4 z-20 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest pointer-events-none">
        Scroll to zoom • Drag to pan
      </div>

      <svg 
        ref={svgRef} 
        className="w-full h-[500px] touch-none"
      />
    </div>
  );
};

export default MindMap;
