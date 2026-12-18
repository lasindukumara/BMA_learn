'use client'
import Heading from '../../utils/Heading'
import AllInvoices from '../../components/Admin/Order/AllInvoices'


const Page = () => {
  return (
    <div>
      <Heading
        title="Elearning - Admin"
        description="ELearning is a platform for students to learn and get help from teachers"
        keywords="Programming, MERN, Redux, Machine Learning"
      />
       <AllInvoices />
    </div>
  )
}

export default Page