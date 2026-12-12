import BackToTop from '../components/common/BackToTop'
import Hero from '../components/Hero/Hero'
import WhoWeHelp from '../components/Home/WhoWeHelp'
import ServicesPreview from '../components/Home/ServicesPreview'
import FeaturedProjects from '../components/Home/FeaturedProjects'
import ProcessPreview from '../components/Home/ProcessPreview'
import FinalCTA from '../components/Home/FinalCTA'


const Home = () => {
  return (
    <div>
      <Hero />
      <WhoWeHelp />
      <ServicesPreview />
      <FeaturedProjects />
      <ProcessPreview />
      <FinalCTA />
      <BackToTop />
    </div>
  )
}

export default Home
