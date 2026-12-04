import type { ReactNode } from 'react';
import { router, useIsFocused, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppHeader } from './AppHeader';
import { ScreenContainer } from './ScreenContainer';

export function AppScreen({
  title,
  subtitle = 'அறுபடை யாத்திரை',
  language = 'en',
  tab = false,
  backTo,
  right,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  language?: 'en' | 'ta';
  tab?: boolean;
  backTo?: Href;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const focused = useIsFocused();

  return (
    <ScreenContainer
      devotional
      inactive={!focused}
      className="gap-4"
      edges={tab ? ['top', 'left', 'right'] : undefined}
      footer={footer}
      header={
        <AppHeader
          devotional
          title={title}
          subtitle={subtitle}
          language={language}
          subtitleLanguage="ta"
          onBack={
            tab
              ? undefined
              : () =>
                  router.canGoBack()
                    ? router.back()
                    : router.replace(backTo ?? '/dashboard')
          }
          right={right}
        />
      }
    >
      <StatusBar style="light" />
      {children}
    </ScreenContainer>
  );
}
