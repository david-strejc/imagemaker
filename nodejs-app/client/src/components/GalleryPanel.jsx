import { Box, Button, Flex, Grid, HStack, Spinner, Text, VStack } from '@chakra-ui/react'
import { FiChevronLeft, FiChevronRight, FiImage, FiRefreshCw } from 'react-icons/fi'
import { ImageCard } from './ImageCard.jsx'

export function GalleryPanel({ images, pagination, onPageChange, onRefresh, onDelete, isLoading }) {
  return (
    <Box p={{ base: 4, md: 6, lg: 10 }}>
      <Flex justify="space-between" align={{ base: 'flex-start', sm: 'center' }} mb={{ base: 5, md: 8 }} direction={{ base: 'column', sm: 'row' }} gap={{ base: 3, sm: 0 }}>
        <Box>
          <Text fontSize={{ base: '2xl', md: '3xl', lg: '4xl' }} fontWeight="bold" bgGradient="linear(to-r, white, gray.400)" bgClip="text" letterSpacing="-1px">
            Gallery
          </Text>
          <Text color="gray.500" mt={1} fontSize={{ base: 'sm', md: 'md' }}>
            {pagination.total} images generated
          </Text>
        </Box>
        <Button
          onClick={onRefresh}
          variant="ghost"
          color="gray.400"
          size={{ base: 'sm', md: 'md' }}
          _hover={{ color: 'white', bg: 'rgba(255,255,255,0.05)' }}
          borderRadius="12px"
          leftIcon={<FiRefreshCw />}
        >
          Refresh
        </Button>
      </Flex>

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
          <Grid templateColumns={{ base: 'repeat(2, 1fr)', sm: 'repeat(auto-fill, minmax(180px, 1fr))', md: 'repeat(auto-fill, minmax(220px, 1fr))' }} gap={{ base: 3, md: 5 }}>
            {images.map((image) => (
              <ImageCard key={image.filename} image={image} onDelete={onDelete} />
            ))}
          </Grid>

          {pagination.totalPages > 1 && (
            <HStack justify="center" mt={{ base: 6, md: 10 }} gap={{ base: 1, md: 2 }} flexWrap="wrap">
              <Button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={!pagination.hasPrev}
                variant="ghost"
                color="gray.400"
                size={{ base: 'sm', md: 'md' }}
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
                    size={{ base: 'sm', md: 'md' }}
                    _hover={{
                      bg: pageNum === pagination.page ? undefined : 'rgba(255,255,255,0.05)',
                      color: 'white',
                    }}
                    borderRadius="10px"
                    minW={{ base: '32px', md: '40px' }}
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
                size={{ base: 'sm', md: 'md' }}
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
