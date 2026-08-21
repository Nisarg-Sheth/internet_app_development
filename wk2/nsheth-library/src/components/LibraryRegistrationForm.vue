<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-8 offset-2 col-md-8 offset-md-2 col-lg-8 offset-lg-2">
                <h1 class="text-center">User Information Form / Credentials</h1>
                <form @submit.prevent="submitForm">
                    <div class="row mb-3">
                        <div class="col-6 col-md-6 col-lg-6">
                            <label for="username" class="form-label">Username</label>
                            <input type="text" id="username" class="form-control" 
                                @blur="() => validateName(true)"
                                @input="() => validateName(false)"
                                v-model="formData.username" />
                                <div v-if="errors.username" class="text-danger">{{ errors.username }}</div>
                        </div>
                        <div class="col-6 col-md-6 col-lg-6">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" id="password" class="form-control"
                                @blur="() => validatePassword(true)"
                                @input="() => validatePassword(false)"
                                v-model="formData.password" />
                                <div v-if="errors.password" class="text-danger">{{ errors.password }}</div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-6 col-md-6 col-lg-6">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input" id="isAustralian"
                                    @blur="() => validateAustralianResident(true)"
                                    @change="() => validateAustralianResident(false)"
                                    v-model="formData.isAustralian" />
                                <label class="form-check-label" for="isAustralian">Australian Resident?</label>
                            </div>
                            <div v-if="errors.isAustralian" class="text-danger">{{ errors.isAustralian }}</div>

                        </div>
                        <div class="col-6 col-md-6 col-lg-6">
                            <label for="gender" class="form-label">Gender</label>
                            <select class="form-select" id="gender"
                                @blur="() => validateGender(true)"
                                @change="() => validateGender(false)"
                                v-model="formData.gender">
                                <option value="female">Female</option>
                                <option value="male">Male</option>
                                <option value="other">Other</option>
                            </select>
                            <div v-if="errors.gender" class="text-danger">{{ errors.gender }}</div>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label for="reason" class="form-label">Reason for joining</label>
                        <textarea class="form-control" id="reason" rows="3"
                            @blur="() => validateReason(true)"
                            @input="() => validateReason(false)"
                            v-model="formData.reason">
                        </textarea>
                        <div v-if="errors.reason" class="text-danger">{{ errors.reason }}</div>
                    </div>
                    <div class="text-center">
                        <button type="submit" class="btn btn-primary me-2">Submit</button>
                        <button type="button" class="btn btn-secondary" @click="clearForm">Clear</button>
                    </div>
                </form>
            </div> 
            <div class="light-only">
                <DataTable 
                    v-if="submittedCards.length"
                    :value="submittedCards"
                    class="mt-5"
                    responsiveLayout="scroll"
                >
                    <Column field="username" header="Username"></Column>
                    <Column field="password" header="Password"></Column>
                    <Column 
                        header="Australian Resident"
                        :body="row => row.isAustralian ? 'Yes' : 'No'"
                    ></Column>
                    <Column field="gender" header="Gender"></Column>
                    <Column field="reason" header="Reason"></Column>
                </DataTable>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';

const formData = ref({
    username: '',
    password: '',
    isAustralian: false,
    reason: '',
    gender: ''
});

const submittedCards = ref([]);

const submitForm = () => {
    validateName(true);
    validatePassword(true);
    validateAustralianResident(true);
    validateGender(true);
    validateReason(true);
    if (!errors.value.username &&
        !errors.value.password && 
        !errors.value.isAustralian && 
        !errors.value.gender && 
        !errors.value.reason
    )
    {
        submittedCards.value.push({
            ...formData.value
        });
        clearForm();
    }
};

const clearForm = () => {
    formData.value = {
        username: '',
        password: '',
        isAustralian: false,
        reason: '',
        gender: ''
    };
};

const errors = ref({ 
    username: null, 
    password: null, 
    resident: null, 
    gender: null, 
    reason: null 
})

const validateName = (blur) => {
    if (formData.value.username.length < 3) {
        if (blur) errors.value.username = "Name must be at least 3 characters";
    }
    else { 
        errors.value.username = null;
    }
}

const validatePassword = (blur) => {
    const password = formData.value.password;
    const minLength = 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?": {}|<>]/.test(password);

    if (password.length < minLength) {
        if (blur) errors.value.password = `Password must be at least ${minLength} characters long.`;
    } else if (!hasUppercase) {
        if (blur) errors.value.password = "Password must contain at least one uppercase letter.";
    } else if (!hasLowercase) {
        if (blur) errors.value.password = "Password must contain at least one lowercase letter.";
    } else if (!hasNumber) {
        if (blur) errors.value.password = "Password must contain at least one number.";
    } else if (!hasSpecialChar) {
        if (blur) errors.value.password = "Password must contain at least one special character.";
    } else {
        errors.value.password = null;
    }
};

const validateAustralianResident = (blur) => {
    if (formData.value.isAustralian == false) {
        if (blur) errors.value.isAustralian = "Must be an australian resident to submit";
    }
    else { 
        errors.value.isAustralian = null;
    }
}

const validateGender = (blur) => {
    if (!formData.value.gender) {
        if (blur) errors.value.gender = "Select at least 1 option";
    }
    else { 
        errors.value.gender = null;
    }
}

const validateReason = (blur) => {
    if (formData.value.reason.length < 10) {
        if (blur) errors.value.reason = "Reason must be at least 10 characters long";
    }
    else { 
        errors.value.reason = null;
    }
}

</script>

<style scoped>
.p-datatable {
  background: #ffff;
  border: 1px solid #ccc;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

</style>
