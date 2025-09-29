

var messageCtrl = angular.module('ism', ['kendo.directives'])
    .controller('MessagesCtrl', function ($scope) {

        $scope.LoadMessages = function () {
            var errorMessages = $('#hidErrorMessages')[0].value;
            var errors = jQuery.parseJSON(errorMessages);
            return errors;
        };

        $scope.Messages = $scope.LoadMessages();

        $scope.AddMessage = function (msg) {
            $scope.Messages.push({ ErrorMessage: msg.replace('"', '') });
        };

        $scope.ClearMessages = function () {
            $scope.Messages = [];
        };

    });

var validator = $("#secureForm").kendoValidator({
    rules: {
        date: function (input) {
            if (input.attr("data-val-date") !== undefined) {
                return input.val() === "" || kendo.parseDate(input.val()) !== null;
            }
            return true;
        },
        lessthancurrentdate: function (input) {

            if (input.attr("data-val-lessthancurrentdate") !== undefined) {

                if (input.val() === "")
                    return false;

                var today = new Date();
                var utcToday = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), today.getUTCHours(), today.getUTCMinutes(), today.getUTCSeconds());
                var x = kendo.parseDate(input.val())

                if (x >= utcToday)
                    return false;
            }
            return true;
        },
        lessthaninvoicedate: function (input) {

            if (input.attr("data-val-lessthaninvoicedate") !== undefined) {

                if (input.val() === "")
                    return false;

                var dependentProperty = input.attr("data-val-lessthaninvoicedate-dependentproperty");
                var dependentValue = kendo.parseDate($("#" + dependentProperty).val());
                var x = kendo.parseDate(input.val());

                if (x >= dependentValue)
                    return false;
            }
            return true;
        },
        lessthanorequaltocurrentdate: function (input) {

            if (input.attr("data-val-lessthanorequaltocurrentdate") !== undefined) {

                if (input.val() === "")
                    return false;

                var today = new Date();
                var utcToday = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), today.getUTCHours(), today.getUTCMinutes(), today.getUTCSeconds());
                var x = kendo.parseDate(input.val())

                if (x > utcToday)
                    return false;
            }
            return true;
        },
        greaterthancurrentdate: function (input) {

            if (input.attr("data-val-greaterthancurrentdate") !== undefined) {

                if (input.val() === "")
                    return false;

                var today = new Date();
                var utcToday = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), today.getUTCHours(), today.getUTCMinutes(), today.getUTCSeconds());
                var x = kendo.parseDate(input.val())

                if (x <= utcToday)
                    return false;
            }
            return true;
        },
        greaterthanorequaltocurrentdate: function (input) {

            if (input.attr("data-val-greaterthanorequaltocurrentdate") !== undefined) {

                if (input.val() === "")
                    return false;

                var today = new Date();
                var utcToday = new Date(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), today.getUTCHours(), today.getUTCMinutes(), today.getUTCSeconds());
                var x = kendo.parseDate(input.val())

                if (x < utcToday)
                    return false;
            }
            return true;
        },
        greaterthanzero: function (input) {
            if (input.attr("data-val-greaterthanzero") !== undefined) {

                if (input.val() === "")
                    return false;

                var amount = input.val();

                if (amount <= 0)
                    return false;
            }
            return true;
        },
        greaterthanorequaltozero: function (input) {
            if (input.attr("data-val-greaterthanorequaltozero") !== undefined) {

                if (input.val() === "")
                    return false;

                var amount = input.val();

                if (amount < 0)
                    return false;
            }
            return true;
        },
        requiredwhen: function (input) {
            if (input.attr("data-val-requiredwhen") !== undefined) {
                var targetValue = input.attr("data-val-requiredwhen-targetvalue");
                var dependentProperty = input.attr("data-val-requiredwhen-dependentproperty");

                var dependentValue = $("#" + dependentProperty).data("kendoDropDownList").value();

                if (dependentValue === targetValue) {
                    if (input.val() === "")
                        return false;
                }
            }
            return true;
        },
        mustmatchwhen: function (input) {
            if (input.attr("data-val-mustmatchwhen") !== undefined) {
                var targetValue = input.attr("data-val-mustmatchwhen-targetvalue");
                var secondaryTargetValue = input.attr("data-val-mustmatchwhen-secondarytargetvalue");
                var dependentProperty = input.attr("data-val-mustmatchwhen-dependentproperty");
                var dependentValueList = input.attr("data-val-mustmatchwhen-dependentvaluelist").split(',');

                var dependentValue = $("#" + dependentProperty).data("kendoDropDownList").value();

                var isExists = false;
                for (var i = 0; i < dependentValueList.length; i++) {
                    if (dependentValueList[i] === dependentValue) {
                        isExists = true;
                        if (input.val() !== targetValue)
                            return false;
                        else
                            break;
                    }
                }
                if (!isExists && (secondaryTargetValue !== "" || secondaryTargetValue !== null))
                {
                    if (input.val() !== secondaryTargetValue)
                        return false;
                }
            }
            return true;
        },

        rangewhen: function (input) {
            if (input.attr("data-val-rangewhen") !== undefined) {

                var dependentProperty = input.attr("data-val-rangewhen-dependentproperty");
                var dependentValue = input.attr("data-val-rangewhen-dependentvalue");
                var secDependentProperty = input.attr("data-val-rangewhen-secdependentproperty");
                var secDependentPositiveValue = input.attr("data-val-rangewhen-secdependentpositivevalue");
                var secDependentNegativeValue = input.attr("data-val-rangewhen-secdependentnegativevalue");
                var positiveTargetRange = input.attr("data-val-rangewhen-positivetargetrange").split(',');
                var negativeTargetRange = input.attr("data-val-rangewhen-negativetargetrange").split(',');

                var dependentPropValue = $("#" + dependentProperty).data("kendoDropDownList").value();
                var secDependentValue = '';

                if ($('input:radio[name=' + secDependentProperty + ']') !== undefined)
                    secDependentValue = $('input:radio[name=' + secDependentProperty + ']:checked').val();
                else if ($('input:select[name=' + secDependentProperty + ']') !== undefined)
                    secDependentValue = $('input:radio[name=' + secDependentProperty + ']:checked').val();

                //Added for the dropDownlist value.
                if (secDependentValue === undefined)
                {
                    if ($("#" + secDependentProperty).data("kendoDropDownList") !== undefined)
                        secDependentValue = $("#" + secDependentProperty).data("kendoDropDownList").value();

                }

                if (dependentPropValue === dependentValue)
                {
                    if (secDependentValue === secDependentPositiveValue) {
                        if (!((parseFloat(input.val()) >= parseFloat(positiveTargetRange[0])) && parseFloat(input.val()) <= parseFloat(positiveTargetRange[1]))) 
                        {
                            return false;
                        }
                    }
                    else if (secDependentValue === secDependentNegativeValue)
                    {
                        if (!(parseFloat(input.val()) >= parseFloat(negativeTargetRange[0]) && parseFloat(input.val()) <= parseFloat(negativeTargetRange[1]))) {
                            return false;
                        }
                    }
                }
            }
            return true;
        },

        maximumwhen: function (input) {
            if (input.attr("data-val-maximumwhen") !== undefined) {

                var dependentProperty = input.attr("data-val-maximumwhen-dependentproperty");
                var dependentValue = input.attr("data-val-maximumwhen-dependentvalue");
                var secDependentProperty = input.attr("data-val-maximumwhen-secdependentproperty");
                var secDependentValue = input.attr("data-val-maximumwhen-secdependentvalue");
                var maximum = input.attr("data-val-maximumwhen-maximum");

                var dependentPropValue = $("#" + dependentProperty).data("kendoDropDownList").value();
                var secDependentPropValue = $("#" + secDependentProperty).data("kendoDropDownList").value();

                if (dependentPropValue === dependentValue) {
                    if (secDependentPropValue === secDependentValue) {
                        var numerictextbox = $("#"+ input[0].id).data("kendoNumericTextBox");
                        var amount = kendo.parseFloat(input.val(), numerictextbox.options.culture);

                        if (amount > maximum) {
                            return false;
                        }                        
                    }
                }
            }
            return true;
        }
    },
    messages: {
        lessthancurrentdate: function (input) {
            // return the message text
            return input.attr("data-val-lessthancurrentdate");
        },
        lessthaninvoicedate: function (input) {
            // return the message text
            return input.attr("data-val-lessthaninvoicedate");
        },
        lessthanorequaltocurrentdate: function (input) {
            // return the message text
            return input.attr("data-val-lessthanorequaltocurrentdate");
        },
        greaterthancurrentdate: function (input) {
            // return the message text
            return input.attr("data-val-greaterthancurrentdate");
        },
        greaterthanorequaltocurrentdate: function (input) {
            // return the message text
            return input.attr("data-val-greaterthanorequaltocurrentdate");
        },
        date: function (input) {
            // return the message text
            return input.attr("data-val-date");
        },
        greaterthanzero: function (input) {
            // return the message text
            return input.attr("data-val-greaterthanzero");
        },
        greaterthanorequaltozero: function (input) {
            // return the message text
            return input.attr("data-val-greaterthanorequaltozero");
        },
        requiredwhen: function (input) {
            // return the message text
            return input.attr("data-val-requiredwhen");
        },
        mustmatchwhen: function (input) {
            // return the message text
            return input.attr("data-val-mustmatchwhen");
        },
        rangewhen: function (input) {
            // return the message text
            return input.attr("data-val-rangewhen");
        },
        maximumwhen: function (input) {
            // return the message text
            return input.attr("data-val-maximumwhen");
        }
    }
}).data("kendoValidator");

var validateUI = function () {
    var _prevCallBackFn;

    // Display validation messages if they exist
    _ShowMessages = function (callbackFn) {

        var ctrlscope = angular.element('#windowMsgDlg').scope();

        // display all business validation messages
        if (ctrlscope.Messages.length > 0) {
            if ((_prevCallBackFn !== undefined) && (_prevCallBackFn !== null_))
                $("#windowMsgDlg").data("kendoWindow").unbind("close", _prevCallBackFn);

            if (callbackFn !== undefined) 
                $("#windowMsgDlg").data("kendoWindow").bind("close", callbackFn);

            $("#windowMsgDlg").data("kendoWindow").center().open();
        } else {
            if (callbackFn !== undefined)
                callbackFn();
        }
    },

    // Hide validation messages
    _HideMessages = function () {
    
        //$("#windowMsgDlg").data("kendoWindow").close();
    },

    // Validate the view. If any error are found, display the validation messages and return false. If no errors are found. Return true.
    _ValidateView = function (showDlg) {

        // Validate the view
        var isValid;
        try{
            if ((isDocumentUploadPage) && (isDocumentUploadPageInvalid) && (showDlg)) {
                isValid = false;
                validator.validate();
                var businessErrors = validator.errors();
                $.merge(businessErrors, documentUploadErrors);
                validator._errors = businessErrors;
            }
            else {
                isValid = validator.validate();
            }}
        catch (e){
            isValid = validator.validate();
        }
        if (showDlg) {
            validator.hideMessages();
        }
        // Display validation messages if necessary
        if ((!isValid) && (showDlg)) {
            var errors = validator.errors();
            var ctrlScope = angular.element('#windowMsgDlg').scope();

            ctrlScope.ClearMessages();
            $(errors).each(function () {
                ctrlScope.AddMessage(this);
            });

            ctrlScope.$apply();

            var errorsTitle = $('#hidErrorsTitle')[0].value;
            var dialog = $("#windowMsgDlg").data("kendoWindow");
            dialog.title(errorsTitle);
            var spanObj = $("#windowMsgDlg").find('span')[0];
            spanObj.className = spanObj.className.replace(' message-success', ' field-validation-error');

            $("#windowMsgDlg").data("kendoWindow").center().open();
        }
        else if ((isValid) && (showDlg)) {
            // Display message that all is good and that there are no errors on the page.
            var errors2 = validator.errors();
            errors2[0] = $('#hidAllGoodMsg')[0].value;
            var ctrlScope2 = angular.element('#windowMsgDlg').scope();

            ctrlScope2.ClearMessages();
            $(errors2).each(function () {
                ctrlScope2.AddMessage(this);
            });

            ctrlScope2.$apply();

            var dialog2 = $("#windowMsgDlg").data("kendoWindow");
            dialog2.title(""); 
            var spanObj2 = $("#windowMsgDlg").find('span')[0];
            spanObj2.className = spanObj2.className.replace(' field-validation-error', ' message-success');

            $("#windowMsgDlg").data("kendoWindow").center().open();
        }

        // Return true/false to the caller
        return isValid;
    };

    // Show Client error message 
    _onCallfromClient = function (errorMsg) {

        var ctrlScope = angular.element('#windowMsgDlg').scope();
        ctrlScope.ClearMessages();

        var errorArray = errorMsg.split("\r");

        if (errorArray.length > 0) {

            for (var i = 0; i < errorArray.length; i++) {
                ctrlScope.AddMessage(errorArray[i]);
            }
        }
        else {
            ctrlScope.AddMessage(errorMsg);
        }

        ctrlScope.$apply();

        $("#windowMsgDlg").data("kendoWindow").center().open();
    };

    return {
        ShowMessages: _ShowMessages,
        HideMessages: _HideMessages,
        ValidateView: _ValidateView,
        clientShow: _onCallfromClient
    }
}();

// Trap mouse clicks anywhere on the view and hide all validation messages.
$("body").click(function () {
    validateUI.HideMessages();
});
