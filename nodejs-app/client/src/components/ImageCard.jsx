import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Box, Button, HStack, Image, Text, useBreakpointValue } from '@chakra-ui/react'
import { FiDownload, FiEdit, FiExternalLink, FiImage, FiTrash2 } from 'react-icons/fi'

const downloadImage = (url, filename) => {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function ImageCard({ image, onDelete, onReuse }) {
  const [showPopup, setShowPopup] = useState(false)
  const imageRef = useRef(null)
  const isMobile = useBreakpointValue({ base: true, md: false })

  return (
    <Box
      bg="linear-gradient(135deg, rgba(25,25,35,0.6) 0%, rgba(15,15,25,0.8) 100%)"
      borderRadius={{ base: '12px', md: '20px' }}
      overflow="visible"
      border="1px solid"
      borderColor="rgba(255,255,255,0.06)"
      transition="all 0.3s"
      _hover={{
        transform: { base: 'none', md: 'translateY(-8px)' },
        boxShadow: { base: 'none', md: '0 30px 60px rgba(0,0,0,0.4)' },
        borderColor: 'rgba(139,92,246,0.3)',
      }}
      position="relative"
      role="group"
    >
      {showPopup && !isMobile &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 999999,
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 40px 80px rgba(0,0,0,0.9), 0 0 0 1px rgba(139,92,246,0.3)',
              border: '2px solid rgba(139,92,246,0.4)',
              background: '#0A0A12',
              padding: '12px',
              pointerEvents: 'none',
              animation: 'popupFadeIn 0.15s ease-out',
            }}
          >
            <style>{`
              @keyframes popupFadeIn {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
                100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
              }
            `}</style>
            <img
              src={image.url}
              alt={image.prompt}
              style={{
                maxHeight: '55vh',
                maxWidth: '55vw',
                objectFit: 'contain',
                borderRadius: '12px',
                display: 'block',
              }}
            />
            <p
              style={{
                color: '#9CA3AF',
                fontSize: '12px',
                marginTop: '8px',
                paddingLeft: '8px',
                paddingRight: '8px',
                maxWidth: '55vw',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {image.prompt}
            </p>
          </div>,
          document.body
        )}

      <Box
        position="relative"
        paddingTop="100%"
        overflow="hidden"
        borderRadius={{ base: '12px 12px 0 0', md: '20px 20px 0 0' }}
        ref={imageRef}
        onMouseEnter={() => !isMobile && setShowPopup(true)}
        onMouseLeave={() => setShowPopup(false)}
      >
        <Image
          src={image.thumbnailUrl || image.url}
          alt={image.prompt}
          position="absolute"
          top={0}
          left={0}
          w="100%"
          h="100%"
          objectFit="cover"
          transition="transform 0.3s"
          cursor="zoom-in"
          _groupHover={{ transform: 'scale(1.05)' }}
        />
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.8) 100%)"
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
        />

        <HStack
          position="absolute"
          top={3}
          right={3}
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
          gap={2}
        >
          <Button
            size="sm"
            bg="rgba(255,255,255,0.9)"
            color="gray.800"
            borderRadius="10px"
            onClick={() => window.open(image.url, '_blank')}
            _hover={{ bg: 'white' }}
            title="View Original"
          >
            <FiExternalLink />
          </Button>
          <Button
            size="sm"
            bg="rgba(239,68,68,0.9)"
            color="white"
            borderRadius="10px"
            onClick={() => onDelete(image.filename)}
            _hover={{ bg: '#EF4444' }}
            title="Delete"
          >
            <FiTrash2 />
          </Button>
        </HStack>

        <HStack
          position="absolute"
          bottom={3}
          left={3}
          right={3}
          opacity={0}
          _groupHover={{ opacity: 1 }}
          transition="opacity 0.3s"
          gap={2}
          justify="center"
        >
          <Button
            size="sm"
            bg="linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)"
            color="white"
            borderRadius="10px"
            onClick={() => downloadImage(image.url, `original_${image.filename}`)}
            _hover={{ transform: 'scale(1.05)' }}
            leftIcon={<FiDownload size={14} />}
          >
            Original
          </Button>
          {image.thumbnailUrl && (
            <Button
              size="sm"
              bg="rgba(34,197,94,0.9)"
              color="white"
              borderRadius="10px"
              onClick={() => downloadImage(image.thumbnailUrl, `thumb_${image.filename}`)}
              _hover={{ bg: '#22C55E', transform: 'scale(1.05)' }}
              leftIcon={<FiDownload size={14} />}
            >
              Thumbnail
            </Button>
          )}
        </HStack>
      </Box>

      <Box p={{ base: 2, md: 4 }}>
        <HStack justify="center" gap={{ base: 3, md: 4 }} mb={{ base: 2, md: 3 }}>
          <Box
            as="button"
            p={{ base: 1.5, md: 2 }}
            borderRadius="8px"
            color="gray.500"
            _hover={{ color: 'gray.300', bg: 'rgba(255,255,255,0.05)' }}
            transition="all 0.2s"
            onClick={() => downloadImage(image.url, `original_${image.filename}`)}
            title="Download Full Size"
          >
            <FiImage size={isMobile ? 16 : 20} />
          </Box>
          {image.thumbnailUrl && (
            <Box
              as="button"
              p={{ base: 1.5, md: 2 }}
              borderRadius="8px"
              color="gray.500"
              _hover={{ color: 'gray.300', bg: 'rgba(255,255,255,0.05)' }}
              transition="all 0.2s"
              onClick={() => downloadImage(image.thumbnailUrl, `thumb_${image.filename}`)}
              title="Download Thumbnail"
            >
              <FiDownload size={isMobile ? 16 : 20} />
            </Box>
          )}
          {onReuse && (
            <Box
              as="button"
              p={{ base: 1.5, md: 2 }}
              borderRadius="8px"
              color="gray.500"
              _hover={{ color: '#A78BFA', bg: 'rgba(139,92,246,0.1)' }}
              transition="all 0.2s"
              onClick={() => onReuse(image)}
              title="Modify this image"
            >
              <FiEdit size={isMobile ? 16 : 20} />
            </Box>
          )}
        </HStack>
        <Text fontSize={{ base: 'xs', md: 'sm' }} color="gray.400" noOfLines={2} lineHeight="1.5">
          {image.prompt}
        </Text>
      </Box>
    </Box>
  )
}
