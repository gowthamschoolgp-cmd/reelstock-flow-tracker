# Reelstock Flow Tracker

Build an app that  need to create an android app the concept is for stock management in paper cup raw material factory so the concept is the paper reel will come and the worker should able to input the reel no size wieght and cm into the stock and multiple user should be able to see it and when they are producing with thta reel they should type that reel no and that reel detials should auto fetch to that user and the reel status should be shown as processing and user also should be able to mark the reel status as completed and it should be linked iwth the die number which is punched the reel in that die size and onky the owner i mean admin should be able to see the full stock details user cannot able to see the full stock available in the factory. add ml catogry like 50 ml or 200 ml we need to type the ml catogry in the input box when we are going to production. create a new catogory for paper reel comapny the options are WC PRIME , SPB PRIME , WC FRIMA , ITC BIO MINI. Make the die no entered in the starting of production itself and once the production is completed the reel details should go to packing page and it should ve filtered by using the ml size and it also should have the weight and how many bundles has been packaged in that reel and its weight with multipler for example 50 kg * 500 and it also should show total net weight of the bundle packed and the reel weight should match if it doesn’t match it should show the remaining weight left to pack for ex 50 kg more to pack. In the wight section make it as we can do multiple entries like 50 kg * 2 and in the next line 10kg * 2. after the packing is completed the owner can click the package of that reel is delivered or not this feature is only available for the owner or the admin not to the worker and once the reel is delivered it should be disapper in 30 day and the countdiwn should run near that reel package delivered like 23hrs left to disapper and that reel data should be deleted in the server an free up space in the database and also the reel count should be updated according to it. In the packing bundle add also another one for wastage and worker may input like 2 lg waste or 3 kg wastage like that and also merge the multiple reel into 1 when it has same ml size dont separate it merge all that into 1. and in the delivery option owner should enter how many bundle has been delivered and how many kg it was and these data should be fetched from the packed bundles which is already packed by the workers and owner can see the remianing stock which is not delivered,in the pacing page if the ml size is same merge all the reels into 1 reel worker doest have to input seperate for different reels make all reel into one and combine the data into 1 in the packing section if the ml is same,and also in the delivery section if the ml size is same then merge all the delivery,make the website lil bit more attractive with tranisition animation and add a dark mode option for the website make a cool transition animation cinemtaic animation

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://reelstock-flow-tracker.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/14bb94be-6d87-4895-a8fe-236c86acbcbc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
