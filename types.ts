import React from 'react';

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  IDEA_LAB = 'IDEA_LAB',
  DESIGN_STUDIO = 'DESIGN_STUDIO',
  NOVELTY_CHECK = 'NOVELTY_CHECK',
  SIMULATOR = 'SIMULATOR',
  PATENT_OFFICE = 'PATENT_OFFICE',
}

export interface InventionContext {
  id: string;
  name: string;
  description: string;
  visualDescription?: string;
  technicalSpecs?: string;
  imageUrl?: string;
}

export interface NoveltyReport {
  isNovel: boolean;
  score: number;
  existingPatents: Array<{ title: string; url: string; summary: string }>;
  analysis: string;
}

export interface SimulationMetric {
  name: string;
  value: number; // 0-100
  status: 'Critical' | 'Warning' | 'Stable' | 'Optimal';
}

export interface SimulationResult {
  metrics: SimulationMetric[];
  feedback: string;
  recommendations: string[];
}

export interface NavItem {
  id: AppView;
  label: string;
  icon: React.ReactNode;
  description: string;
}