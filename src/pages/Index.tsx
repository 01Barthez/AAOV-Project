import React from 'react';
import { SetupPage } from './SetupPage';
import type { SessionConfig } from '@/types';

interface IndexProps {
  onConfigComplete: (config: SessionConfig) => void;
}

const Index: React.FC<IndexProps> = ({ onConfigComplete }) => {
  return <SetupPage onConfigComplete={onConfigComplete} />;
};

export default Index;
