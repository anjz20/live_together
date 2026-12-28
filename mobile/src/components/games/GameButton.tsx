import React from 'react';
import { GradientButton } from '../ui/GradientButton';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
}

export const GameButton: React.FC<Props> = (props) => <GradientButton {...props} />;
