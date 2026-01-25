<template>
  <q-page class="q-pa-xl bg-image">
    <div class="row justify-center">
      <q-card class="my-card q-pa-xl" style="width: 65%">
        <q-card-section>
          <div class="column items-center q-gutter-xl full-width">
            <div class="iceberg-regular text-h3 text-center">What is PartWishlister?</div>
            <div class="text-body1 text-center" style="max-width: 800px">
              PartWishlister is an application designed to help users keep track of computer parts
              they wish to purchase in the future. Users can enter details about each part,
              including its name, category, price, and a link to where it can be purchased. The
              application allows users to create a wishlist of parts they are interested in, making
              it easier to plan future purchases and manage their budget.
            </div>
          </div>
          <div class="row q-col-gutter-xl full-width q-mt-xl">
            <div class="col-12 col-md-6">
              <q-btn
                label="Add Parts!"
                color="primary"
                size="xl"
                class="full-width q-py-xl iceberg-regular hover-btn"
                to="/partW"
              />
            </div>

            <div class="col-12 col-md-6">
              <q-btn
                label="Wishlist"
                color="primary"
                size="xl"
                class="full-width q-py-xl iceberg-regular hover-btn"
                to="/PCwishlist"
              />
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>
<style></style>
<script setup></script>
