import UnderConstruction from '@/app/components/UnderConstruction'
import React from 'react'



const page = () => {
  return true ? (
    <UnderConstruction />
  ) : (
    <div>page</div>
  )
}

export default page