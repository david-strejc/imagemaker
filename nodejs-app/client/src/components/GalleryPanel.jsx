import { Box, Button, Flex, Grid, HStack, Spinner, Text, VStack } from '@chakra-ui/react'
import { FiChevronLeft, FiChevronRight, FiImage, FiRefreshCw } from 'react-icons/fi'
import { ImageCard } from './ImageCard.jsx'

export function GalleryPanel({ images, pagination, onPageChange, onRefresh, onDelete, isLoading }) {
  return (
    <Box p={10}>
      <HStack justify="space-between" mb={8}>
        <Box>
          <Text fontSize="4xl" fontWeight="bold" bgGradient="linear(to-r, white, gray.400)" bgClip="text" letterSpacing="-1px">
            Gallery
          </Text>
          <Text color="gray.500" mt={1}>
            {pagination.total} images generated
          </Text>
        </Box>
        <Button
          onClick={onRefresh}
          variant="ghost"
          color="gray.400"
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.05)' }}
          borderRadius="12px"
          leftIcon={<FiRefreshCw />}
        >
          Refresh
        </Button>
      </HStack>

      {isLoading ? (
        <Flex justify="center" align="center" minH="400px">
          <VStack gap={4}>
            <Spinner size="xl" color="#8B5CF6" thickness="3px" />
            <Text color="gray.500">Loading images...</Text>
          </VStack>
        </Flex>
      ) : images.length === 0 ? (
        <Flex justify="center" align="center" minH="400px" direction="column" gap={4}>
          <Box p={6} borderRadius="full" bg="rgba(139,92,246,0.1)">
            <FiImage size={48} color="#8B5CF6" />
          </Box>
          <Text color="gray.400" fontSize="lg">No images yet</Text>
          <Text color="gray.600">Start generating to fill your gallery</Text>
        </Flex>
      ) : (
        <>
          <Grid templateColumns="repeat(auto-fill, minmax(220px, 1fr))" gap={5}>
            {images.map((image) => (
              <ImageCard key={image.filename} image={image} onDelete={onDelete} />
            ))}
          </Grid>

          {pagination.totalPages > 1 && (
            <HStack justify="center" mt={10} gap={2}>
              <Button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={!pagination.hasPrev}
                variant="ghost"
                color="gray.400"
                _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
                _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
                borderRadius="10px"
              >
                <FiChevronLeft />
              </Button>

              {[...Array(Math.min(pagination.totalPages, 7))].map((_, i) => {
                let pageNum
                if (pagination.totalPages <= 7) {
                  pageNum = i + 1
                } else if (pagination.page <= 4) {
                  pageNum = i + 1
                } else if (pagination.page >= pagination.totalPages - 3) {
                  pageNum = pagination.totalPages - 6 + i
                } else {
                  pageNum = pagination.page - 3 + i
                }

                if (pageNum < 1 || pageNum > pagination.totalPages) return null

                return (
                  <Button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    variant={pageNum === pagination.page ? 'solid' : 'ghost'}
                    bg={pageNum === pagination.page ? 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)' : 'transparent'}
                    color={pageNum === pagination.page ? 'white' : 'gray.400'}
                    _hover={{
                      bg: pageNum === pagination.page ? undefined : 'rgba(255,255,255,0.05)',
                      color: 'white',
                    }}
                    borderRadius="10px"
                    minW="40px"
                  >
                    {pageNum}
                  </Button>
                )
              })}

              <Button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={!pagination.hasNext}
                variant="ghost"
                color="gray.400"
                _hover={{ bg: 'rgba(255,255,255,0.05)', color: 'white' }}
                _disabled={{ opacity: 0.3, cursor: 'not-allowed' }}
                borderRadius="10px"
              >
                <FiChevronRight />
              </Button>
            </HStack>
          )}
        </>
      )}
    </Box>
  )
}
