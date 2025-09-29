lssMvcApp.controller('userProfileCtrl', ['$scope', '$route', '$templateCache', 'commonLssService', '$http', 'lssAPIFactory', function ($scope, $route, $templateCache, commonLssService, $http, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Profile");

        GetProfilePhoto();

        function GetProfilePhoto() {
            $http({
                method: 'POST',
                cache: false,
                async: true,
                dataType: "json",
                url: "" + GetProfilePhotoAPI + "?envId=" + localStorageService.get("userProfileData").EnvId + "&empid=" + localStorageService.get("userProfileData").EmployeeId,
                    responseType: 'arraybuffer',
                    headers: {
                        'Content-Type': 'image/png'
                    }

            }).success(function (data, status, headers) {
                var arrayBufferView = new Uint8Array(data);
                var blob = new Blob([arrayBufferView], { type: "image/jpeg" });
                if (blob.size > 0) {
                    var urlCreator = window.URL || window.webkitURL;
                    var imageUrl = urlCreator.createObjectURL(blob);
                    $(".ProfileImage").attr('src', imageUrl)
                }
            });

        }
    
    $scope.CommonLabels = GetScreenLocalizationLabels("CommonScreenResources");
    $scope.GlobalSearchLabels = GetScreenLocalizationLabels("GlobalSearchScreenResources");
    $scope.Labels = GetScreenLocalizationLabels("AdminLawfirm");
    $scope.LabelsTK = GetScreenLocalizationLabels("SetTimekeeperRates");
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("AdminLawfirm");
    $scope.LabelsUserProfile = commonLssService.getCurrentLabels();
    //  $scope.ClaimLabels = GetScreenLocalizationLabels("ClaimsList");
    // $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.isEditprofile = true;
    $scope.isEditQuestions = false;
    $scope.isQuestionDataLoaded = false;
    $scope.isAnswerDataLoaded = false;

    //$scope.questionsList = {
    //    transport: {
    //        read: {
    //            dataType: "json",
    //            url: getSecurityQuestions
    //        }
    //    }
    //};

    lssAPIFactory.lssAPIConnect("GET", getSecurityQuestions)
        .success(function (result) {
            //$scope.questionsList = [{QuestionId: 0, Question: "", Answer: ""}];
            //$scope.questionsList.push(result);
            $scope.questionsList = result;
            $scope.isQuestionDataLoaded = true;

            lssAPIFactory.lssAPIConnect("GET", getSecurityAnswers)
                .success(function (result) {
                    $scope.secretquestions = result;
                    while ($scope.secretquestions.length < 4) {
                        $scope.secretquestions.push({ QuestionId: 0, Question: "", Answer: "" });
                    }
                    $scope.isAnswerDataLoaded = true;
                });
        });


    $scope.EditQuestions = function () {
        $scope.isEditQuestions = true;
    };

    $scope.UpdateQuestions = function () {
        let idArr = [];
        for (let i = 0; i < $scope.secretquestions.length; i++) {
            if (idArr.find(function (val) { return val == $scope.secretquestions[i].QuestionId })) {
                return showLssMessage("Security Questions Error", "Please select 4 different questions");
            }
            idArr.push($scope.secretquestions[i].QuestionId || 0)
            if ($scope.secretquestions[i].QuestionId === "") {
                $scope.secretquestions[i].QuestionId = 0;
            }
        }
        lssAPIFactory.lssAPIConnect("POST", postSecurityAnswers, { answers: [$scope.secretquestions] })
            .success(function () {
                showLssNotification("Security Questions", "Security Questions have been saved successfully", "success");
            });
    };

    $.ajax({
        url: GetBasicProfileDetailsAPI,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
            empId: localStorageService.get("userProfileData").EmployeeId
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.basicProfileData = result;
        },
        error: function (result) {

        }
    });
    $("#userFax").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    $("#userphone").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    $("#usercellphone").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    $scope.Editprofile = function () {
        $scope.isEditprofile = false;


    }

    $scope.UpdateProfile = function () {
        validator = $("#UserProfileEdit").kendoValidator({
                rules: {
                    selectionRequired: function (input) {
                        if ((input.is("[name='FirstName']") || input.is("[name='FirstName']")) && input[0].value === "") {
                            return false;
                        }

                        return true;
                    },
                    phonevalidation: function (input) {
                        if (input.is("[name='Phone']") && input[0].value !== '') {
                            if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    cellphonevalidation: function (input) {
                        if (input.is("[name='CellPhone']") && input[0].value !== '') {
                            if (input.is("[name='CellPhone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    faxvalidation: function (input) {
                        if (input.is("[name='Fax']") && input[0].value !== '') {
                            if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    },
                    faxvalidation: function (input) {
                        if (input.is("[name='Fax']") && input[0].value !== '') {
                            if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                                return false;
                            }
                        }
                        return true;
                    }

                }

            }).data("kendoValidator");
        if (validator.validate()) {
                $.ajax({
                    url: UpdateBasicProfileAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        Empid: localStorageService.get("userProfileData").EmployeeId,
                        FirstName: $scope.basicProfileData.FirstName,
                        LastName: $scope.basicProfileData.LastName,
                        MiddleName: $scope.basicProfileData.MiddleName,
                        Phone: $scope.basicProfileData.Phone,
                        CellPhone: $scope.basicProfileData.CellPhone,
                        Fax: $scope.basicProfileData.Fax,
                        Email: $scope.basicProfileData.Email,
                    },
                    dataType: "json",
                    async: false,
                    cache: false,
                    success: function (result) {

                        showLssNotification("", "Profile Updated Successfully");

                    },
                    error: function (result) {

                    }
                });
            }
        }


    



$scope.clear = function () {
    $scope.isEditprofile = true;
}


}]);

