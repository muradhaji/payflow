import { Card, Text, Title } from '@mantine/core';

type EmptyStateProps = {
  title: string;
  description?: string;
};

/** A page or a list with nothing in it. */
const EmptyState = ({ title, description }: EmptyStateProps) => (
  <Card ta='center' px='xl' py={72}>
    <Title order={2}>{title}</Title>
    {description && (
      <Text c='dimmed' mt={8}>
        {description}
      </Text>
    )}
  </Card>
);

export default EmptyState;
