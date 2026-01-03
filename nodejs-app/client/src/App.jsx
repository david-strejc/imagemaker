import { useCallback, useEffect, useState } from 'react'
import { Box, Flex, IconButton, useDisclosure, useBreakpointValue } from '@chakra-ui/react'
import { FiMenu } from 'react-icons/fi'
import { Sidebar } from './components/Sidebar.jsx'
import { GeneratePanel } from './components/GeneratePanel.jsx'
import { GalleryPanel } from './components/GalleryPanel.jsx'
import { SettingsPanel } from './components/SettingsPanel.jsx'
import { api } from './api.js'

function App() {
  const [activeTab, setActiveTab] = useState('generate')
  const [images, setImages] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false,
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoadingGallery, setIsLoadingGallery] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const isMobile = useBreakpointValue({ base: true, md: false })

  const fetchImages = useCallback(async (page = 1) => {
    setIsLoadingGallery(true)
    try {
      const response = await api.get('/images', { params: { page, perPage: 24 } })
      setImages(response.data.items)
      setPagination({
        page: response.data.page,
        totalPages: response.data.totalPages,
        total: response.data.total,
        hasNext: response.data.hasNext,
        hasPrev: response.data.hasPrev,
      })
    } catch (error) {
      console.error('Error fetching images:', error)
    } finally {
      setIsLoadingGallery(false)
    }
  }, [])

  useEffect(() => {
    fetchImages()
  }, [fetchImages])

  const handleGenerate = async (prompt, aspectRatio, model, referenceImageBase64 = null) => {
    setIsGenerating(true)
    try {
      const endpoint = model === 'gemini' ? '/generate/gemini' : '/generate/replicate'
      const payload = { prompt, aspectRatio }
      if (model === 'gemini' && referenceImageBase64) payload.referenceImage = referenceImageBase64

      await api.post(endpoint, payload)
      fetchImages()
      return true
    } catch (error) {
      console.error('Error generating image:', error)
      alert(error.response?.data?.error || 'Failed to generate image')
      return false
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDeleteImage = async (filename) => {
    if (!confirm('Delete this image?')) return
    try {
      await api.delete(`/images/${filename}`)
      fetchImages(pagination.page)
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    onClose()
  }

  return (
    <Flex minH="100vh" bg="linear-gradient(135deg, #0A0A12 0%, #12121A 50%, #0A0A12 100%)">
      {/* Mobile hamburger button */}
      {isMobile && (
        <IconButton
          icon={<FiMenu size={24} />}
          aria-label="Open menu"
          onClick={onOpen}
          position="fixed"
          top={4}
          left={4}
          zIndex={20}
          bg="rgba(25,25,35,0.9)"
          color="white"
          borderRadius="12px"
          border="1px solid rgba(255,255,255,0.1)"
          _hover={{ bg: 'rgba(139,92,246,0.3)' }}
        />
      )}

      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        isOpen={isOpen}
        onClose={onClose}
        isMobile={isMobile}
      />

      <Box flex={1} overflowY="auto" minH="100vh" pt={isMobile ? '60px' : 0}>
        {activeTab === 'generate' && (
          <GeneratePanel
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            images={images}
            onDeleteImage={handleDeleteImage}
            onRefresh={() => fetchImages(pagination.page)}
            isLoadingGallery={isLoadingGallery}
            pagination={pagination}
            onPageChange={fetchImages}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryPanel
            images={images}
            pagination={pagination}
            onPageChange={fetchImages}
            onRefresh={() => fetchImages(pagination.page)}
            onDelete={handleDeleteImage}
            isLoading={isLoadingGallery}
          />
        )}

        {activeTab === 'settings' && <SettingsPanel />}
      </Box>
    </Flex>
  )
}

export default App
