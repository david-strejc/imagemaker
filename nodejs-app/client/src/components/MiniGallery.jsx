import { Box, Button, Flex, Grid, HStack, Spinner, Text } from '@chakra-ui/react'
import { FiChevronLeft, FiChevronRight, FiImage, FiRefreshCw } from 'react-icons/fi'
import { ImageCard } from './ImageCard.jsx'

export function MiniGallery({ images, onDelete, onRefresh, isLoading, pagination, onPageChange, onReuse }) {
  if (isLoading) {
    return (
      <Flex justify="center" py={10}>
        <Spinner size="lg" color="#8B5CF6" />
      </Flex>
    )
  }

  if (images.length === 0) {
    return (
      <Flex justify="center" align="center" py={10} direction="column" gap={3}>
        <Box p={4} borderRadius="full" bg="rgba(139,92,246,0.1)">
          <FiImage size={32} color="#8B5CF6" />
        </Box>
        <Text color="gray.500">No images yet. Start generating!</Text>
      </Flex>
    )
  }

  return (
    <Box>
      <HStack justify="space-between" mb={4}>
        <Text fontSize="lg" fontWeight="600" color="white">
          Recent Images <Text as="span" color="gray.500" fontWeight="400">({pagination.total})</Text>
        </Text>
        <Button
          size="sm"
          variant="ghost"
          color="gray.400"
          onClick={onRefresh}
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.05)' }}
          leftIcon={<FiRefreshCw size={14} />}
        >
          Refresh
        </Button>
      </HStack>
      <Grid templateColumns="repeat(auto-fill, minmax(180px, 1fr))" gap={4}>
        {images.slice(0, 10).map((image) => (
          <ImageCard key={image.filename} image={image} onDelete={onDelete} onReuse={onReuse} />
        ))}
      </Grid>

      {pagination.totalPages > 1 && (
        <HStack justify="center" mt={6} gap={2}>
          <Button
            size="sm"
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={!pagination.hasPrev}
            variant="ghost"
            color="gray.400"
            _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
            _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
            borderRadius="8px"
          >
            <FiChevronLeft />
          </Button>
          <Text color="gray.400" fontSize="sm">
            {pagination.page} / {pagination.totalPages}
          </Text>
          <Button
            size="sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={!pagination.hasNext}
            variant="ghost"
            color="gray.400"
            _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
            _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
            borderRadius="8px"
          >
            <FiChevronRight />
          </Button>
        </HStack>
      )}
    </Box>
  )
}
