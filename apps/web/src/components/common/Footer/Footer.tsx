import { Box, Text } from '@mantine/core';

import ResponsiveContainer from '../ResponsiveContainer/ResponsiveContainer';

function Footer() {
  return (
    <Box p='sm'>
      <ResponsiveContainer>
        <Text size='sm' c='dimmed' ta={{ base: 'center', xs: 'left' }}>
          © 2025 | Murad Hajiyev
        </Text>
      </ResponsiveContainer>
    </Box>
  );
}

export default Footer;
