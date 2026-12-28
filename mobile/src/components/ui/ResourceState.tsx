import React from 'react';
import { View } from 'react-native';
import { EmptyState } from './EmptyState';
import { SkeletonList } from './LoadingSkeleton';

interface Props {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  isEmpty: boolean;
  empty: { title: string; text: string; action?: string; onAction?: () => void };
  skeleton?: React.ReactNode;
  children: React.ReactNode;
}

/** The three moments before there is something to show. What is already on screen always wins over an error. */
export const ResourceState: React.FC<Props> = ({ loading, error, onRetry, isEmpty, empty, skeleton, children }) => {
  if (!isEmpty) return <>{children}</>;
  if (loading) return <View>{skeleton ?? <SkeletonList />}</View>;
  if (error) return <EmptyState title="This page is out of reach" text={error} action="Try again" onAction={onRetry} />;
  return <EmptyState {...empty} />;
};
