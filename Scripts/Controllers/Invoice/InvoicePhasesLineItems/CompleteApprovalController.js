lssMvcApp.controllerProvider.register("CompleteApprovalCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels, pagekey) {
        if (pagekey != "ICOMA")
            return;
        var profileData = localStorageService.get("userProfileData");
        var MatterID = localStorageService.get("SelectedMatterId");
        var TPEApproverScr = localStorageService.get("TPEApprover");
        commonLssService.setTitle("Complete Approval");
        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmCompleteApproval) != 'undefined')
                confirmLeavePage(event, $scope.frmCompleteApproval.$dirty, commonLssService.getTarget())
        });
        $scope.IsPharmacist = false;
        $.ajax({
            url: IsParentCompanyPharmacistAPI,
            data: {
                envId: profileData.EnvId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result == "true") $scope.IsPharmacist = true;
            },
            error: function (result) {
                console.log(result.responseText);
            }
        });
        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.selectedinvoiceswithMatter = localStorageService.get("selectedinvoiceswithMatter");
        if ($scope.selectedinvoiceswithMatter !== null) {
            var params = commonLssService.getPopupParameters();
            var batKicks = $scope.selectedinvoiceswithMatter.filter(function (el) {
                return (el.Invoiceid == params.InvoiceID);
            });
            if (params.InvoiceID != undefined) {
                var cl = params.ClaimNo == "" ? batKicks[0].ClaimNo : params.ClaimNo;
                var nt = params.MatterName == "" ? batKicks[0].MatterName : params.MatterName;
                var sDivision = batKicks[0].Division;
                var sAmount = batKicks[0].Amount;
                var sFirmInvNo = batKicks[0].FirmInvoiceNo;
                var sMatterId = batKicks[0].MatterID;
                var sClaimRep = batKicks[0].ClaimRep;
                if ($scope.IsPharmacist)
                    $scope.Subject = "Division: " + sDivision + ", Claim No: " + cl + ", Matter Name: " + nt;
                else
                    $scope.Subject = "Invoice Id: " + params.InvoiceID + ", Claim No: " + cl + ", Matter Name: " + nt;

                $scope.EmailContent = $scope.Labels.lblTextMsg + "<br>Invoice Id: " + params.InvoiceID + "<br>Firm Invoice Number: " + sFirmInvNo + "<br>Submitted Amount: " + sAmount + "<br>Matter ID: " + sMatterId + "<br>Claim No: " + cl + "<br>Claim Rep: " + sClaimRep;
            }
        }
        //var url = window.location.hash;
        //var Ids = url.substring(url.lastIndexOf('/') + 1);
        //var _popupIndicator = Ids.split(",")[0];

        //if (_popupIndicator === "POPUP") {
        //    //$('#layoutHeader').hide(); //Hide the layout header.
        //    //$('#layoutFooter').hide(); //Hide the layout footer.
        //}

        var searchDirScope = $scope.$new();
        var searchDirController = $controller('SearchDirCtrl', {
            $scope: searchDirScope
        });
        var EmailToAddress = localStorageService.get("ApprovarToAddress");
        if (EmailToAddress == null) EmailToAddress = '';
        if ($scope.IsPharmacist) 
            $scope.EmailTo = 'claims@phmic.com';
        else
            $scope.EmailTo = EmailToAddress;


        $scope.EmailBCC = '';
        $scope.SendApprovalEmail = function () {

            var validator = $("#CompleteApprovalCtrl").kendoValidator({
                rules: {
                    ToEmailRule: function (input) {
                        var isValid = true;
                        var ToEmail = $('#txtEmailTo').val();
                        if (input.is("[id=txtEmailTo]")) {
                            if (typeof ToEmail == null || ToEmail == "")
                                isValid = false;
                        }
                        return isValid;
                    },


                    ToEmailValidRule: function (input) {

                        var isValid = true;
                        var ToEmailVal = $('#txtEmailTo').val();
                        if (input.is("[id=txtEmailTo]")) {
                            if (ToEmailVal != "" && !commonLssService.isValidEmailAddress(ToEmailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                    CcEmailValidRule: function (input) {
                        var isValid = true;
                        var CcEmailVal = $('#txtEmailCC').val();
                        if (input.is("[id=txtEmailCC]")) {
                            if (CcEmailVal != "" && !commonLssService.isValidEmailAddress(CcEmailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                    BcCMailValidRule: function (input) {
                        var isValid = true;
                        var BcCMailVal = $('#txtEmailBCC').val();
                        if (input.is("[id=txtEmailBCC]")) {
                            if (BcCMailVal != "" && !commonLssService.isValidEmailAddress(BcCMailVal))
                                isValid = false;
                        }
                        return isValid;
                    },
                },
                messages: {
                    ToEmailRule: $scope.Labels.ICOMA_ToAddress,
                    ToEmailValidRule: $scope.Labels.ICOMA_ToInvalid,
                    CcEmailValidRule: $scope.Labels.ICOMA_CCInvalid,
                    BcCMailValidRule: $scope.Labels.ICOMA_BCCInvalid,
                }

            }).data("kendoValidator");


            //var validator = $("#CompleteApprovalCtrl").kendoValidator().data("kendoValidator");
            if (validator.validate()) {

                var FromEmailAddress = commonLssService.getEmailFromAddress(profileData.UserEmail);

                if (FromEmailAddress == "" || FromEmailAddress == "undefined") {
                    showLssNotification('', $scope.Labels.ICOMA_ManFromAddress, 'error');
                    return;
                }

                if (FromEmailAddress !== "" && FromEmailAddress !== "undefined" && !commonLssService.isValidEmailAddress(FromEmailAddress)) {
                    showLssNotification('', $scope.Labels.ICOMA_FromAddress + " (" + FromEmailAddress + ") " + $scope.Labels.ICOMA_InvalidMsg, 'error');
                    return;
                }

                $scope.Subject = $scope.Subject + " (Approval Required for matter Id = " + MatterID + " )";
                $.ajax({
                    url: sendemailAPI,
                    data: {
                        envId: profileData.EnvId,
                        strTo: $scope.EmailTo,
                        strFrom: profileData.UserEmail,
                        strCc: (typeof $scope.EmailCC === 'undefined') ? "" : $scope.EmailCC,
                        strBcc: $scope.EmailBCC,
                        strSubject: $scope.Subject,
                        strBodyMsg: (typeof $scope.EmailContent === 'undefined') ? "" : $scope.EmailContent,
                        matterId: localStorageService.get("SelectedMatterId"),
                        firmId: 0,
                        lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        //Clear controls and Go back to GridView and refresh the grid ! ?
                        localStorageService.add("ApprovarToAddress", result);
                        bootbox.dialog({
                            message: $scope.Labels.ApprovalEmailSuccessMsg,
                            title: $scope.Labels.LegalSolutionSuite,
                            buttons: {
                                Ok: {
                                    label: $scope.Labels.Ok,
                                    callback: function () {
                                        if (TPEApproverScr=="Yes")
                                            $("#Approverdialog").data("kendoWindow").close();
                                        else
                                            $("#dialog").data("kendoWindow").close();

                                    }
                                }
                            }
                        });
                    },
                    error: function (result) {
                        bootbox.dialog({
                            message: $scope.Labels.ApprovalEmailFailedMsg,
                            title: $scope.Labels.LegalSolutionSuite,
                            buttons: {
                                Ok: {
                                    label: $scope.Labels.Ok,
                                    callback: function () {
                                        if (TPEApproverScr == "Yes")
                                            $("#Approverdialog").data("kendoWindow").close();
                                        else
                                            $("#dialog").data("kendoWindow").close();
                                    }
                                }
                            }
                        });
                    }
                });
            }
        }

        //search directory code
        $scope.SearchDirectory = function (catCode, boundLabel) {
            $scope.directoryCategoryCode = catCode;
            $scope.boundLabel = boundLabel;
            $("#directoryWindow").html("");
            $scope.directoryWindow.unbind("activate");
            $scope.directoryWindow.refresh({
                url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
            });
            $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
            $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
            $scope.directoryWindow.open().center();
        };

        $scope.OpenDirectorySearch = function () {
            searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
        };

        searchDirScope.$on('employee-assigned', function (event, employeeObj) {
            var mappedLabel = $parse($scope.boundLabel);

            if ($scope.boundLabel !== '') {
                mappedLabel.assign($scope, employeeObj.emailId);
            }

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            $scope.directoryWindow.close();
        });
    });
}]);