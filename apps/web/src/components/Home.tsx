import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { Button, Flex, Text, Title } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';

export default function Home() {
  const { t } = useTranslation();

  return (
    <Flex flex={1} align='center' justify='center'>
      <Flex py='lg' direction='column' gap='lg' justify='center' align='center'>
        <Title order={1} size='h1' ta='center' fw={700}>
          <Trans
            i18nKey='components.home.intro.title'
            components={{ 1: <br /> }}
          />
        </Title>
        <Text size='md' ta='center' c='dimmed' fw={700}>
          <Trans
            i18nKey='components.home.intro.description'
            components={{ 1: <br /> }}
          />
        </Text>

        <Flex justify='center' align='center' gap='md' wrap='wrap'>
          <Button component={Link} to='/signup'>
            {t('buttons.getStarted.label')}
          </Button>
          <Button
            component='a'
            target='_blank'
            href='https://muradhajiyev.vercel.app/projects'
            variant='subtle'
            rightSection={<IconExternalLink size={20} />}
          >
            {t('buttons.otherProjects.label')}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
