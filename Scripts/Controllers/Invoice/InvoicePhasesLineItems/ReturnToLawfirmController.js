var profileData = localStorageService.get("userProfileData");
lssMvcApp.controllerProvider.register("RtrnToLawfirmCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Return To Lawfirm");

    $scope.InvoiceId = "";
    
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.InvoiceId = localStorageService.get("selectedinvoices");
    $scope.ShowInvoiceSelectionDiv = false;
    $scope.selectedInvoicesList = localStorageService.get("selectedinvoices");
    invId = $scope.selectedInvoicesList.split(',');

    //When multiple invoices selected
    if ($scope.selectedInvoicesList.split(',').length > 1) {
        $scope.ShowInvoiceSelectionDiv = true;
        var newObject =[];
        for (var i = 0; i < invId.length; i++) {
            newObject.push({invoiceId: invId[i]});
        }
        $scope.invoices = newObject;
    }
    else {
        $scope.InvoiceId = $scope.selectedInvoicesList.split(',')[0];
    }

    //Start - Type ComboBox Data
    $scope.getReturnReasons = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getReturnReasonsAPI,
                    data: { iEnvID: profileData.EnvId },
                    dataType: "json",
                    async: false,
                    cache: true,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    //End - Type ComboBox Data

    //On click OK of Invoice selection
    $scope.ShowReturnInvoiceDiv = function () {
        $scope.ShowInvoiceSelectionDiv = false;
        $scope.InvoiceId = $scope.invoicevm;
    };

    //On click Return Invoice button show confirm dialog
    $scope.returnInvoice = function () {
        //Validate for mandatory input fields
        var validator = $("#returnInvoiceWindow").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
	        bootbox.dialog({
	            message: $scope.Labels.lblRetLFCnfrm,
	            title: $scope.Labels.lblRetLFQuesTitle,
	            buttons: {
	                Yes: {
	            label: $scope.Labels.AnswerYes,
	                    callback: function () {
	                        $scope.ReturnToLawfirm(); //On click OK call AJAX method
	                    }
	                },
	                NO: {
	                        label: $scope.Labels.AnswerNo
	                    }
	                }
	        });
        }
    };

    //AJAX - Return invoice to Law firm
    $scope.ReturnToLawfirm = function () {
            $.ajax({
                url: returnInvoiceToLawfirmAPI,
                data: {
                    envId: profileData.EnvId,
                    invoiceId: $scope.InvoiceId,
                    employeeId: profileData.EmployeeId
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.insertRefusal(); //Insert the refusal data for Lawfirm
                },
                error: function (result) {
                    //Show a status message that operation has been failed !
                    //Clear controls and go back to InvoicePhasesHomePage.
                    $("#ReasonComboBox").val("")
                    $("#notestext").val("");
                }
            });
    };
    //AJAX - Return invoice to Law firm    

    //AJAX - Insert Refusal
    $scope.insertRefusal = function () {        
        var date = new Date();
        var TodayDate = (date.getMonth() + 1) + "/" + date.getDate() + "/" + date.getFullYear();
        var note = profileData.FirstName + ' ' + profileData.LastName + '_' + TodayDate + ':';

        $.ajax({
            url: insertRefusalAPI,
            data: {
                envId: profileData.EnvId,
                invoiceId: $scope.InvoiceId,
                employeeId: profileData.EmployeeId,
                reason: $("#ReasonComboBox").val(),
                notes: note + $("#notestext").val(),
                phase: localStorageService.get("invPhaseName"),
                size: "0",
                status: "1"
            },
            dataType: "json",
            async: false,
            success: function (result) {
                //Go back to InvoicePhasesHomePage.
                bootbox.dialog({
                    closeButton: false,
                    message: $scope.Labels.ReturnToLawfirmSuccessMsg,
                    title: $scope.Labels.LegalSolutionsSuite,
                    buttons: {
                        Ok: {
                            label: $scope.Labels.Ok,
                            callback: function () {
                                window.location = returnFullUrl("/Invoice/InvoicePhasesHome/");
                            }
                        }
                    }
                });
               // showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.ReturnToLawfirmSuccessMsg);
               
            },
            error: function (result) {
                //Show a status message that operation has been failed !
                //Clear controls and go back to InvoicePhasesHomePage.
                showLssMessage($scope.Labels.LegalSolutionsSuite, result);
                $("#ReasonComboBox").data("kendoComboBox").text('');
                $("#notestext").val("");
            }
        });
    };
    //AJAX - Insert Refusal

    //Cancel Return Invoice Action
    $scope.cancelRetInv = function () {
        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
    };
    //Cancel Return Invoice Action

}]);
